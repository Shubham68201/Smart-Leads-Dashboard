import { Response, NextFunction } from 'express';
import Lead from '../models/Lead';
import { AuthRequest, LeadFilters, LeadStatus, LeadSource } from '../types';
import { sendSuccess, sendError } from '../utils/response';
import mongoose from 'mongoose';

const buildLeadQuery = (
  filters: LeadFilters,
  userId: string,
  userRole: string
): Record<string, unknown> => {
  const query: Record<string, unknown> = {};

  // Sales users can only see their own leads
  if (userRole === 'sales') {
    query.createdBy = new mongoose.Types.ObjectId(userId);
  }

  if (filters.status) query.status = filters.status;
  if (filters.source) query.source = filters.source;

  if (filters.search) {
    const regex = new RegExp(filters.search, 'i');
    query.$or = [{ name: regex }, { email: regex }];
  }

  return query;
};

export const getLeads = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      status,
      source,
      search,
      sort = 'latest',
      page = '1',
      limit = '10',
    } = req.query as Record<string, string>;

    const filters: LeadFilters = {
      status: status as LeadStatus,
      source: source as LeadSource,
      search,
      sort: sort as 'latest' | 'oldest',
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    };

    const pageNum = Math.max(1, filters.page || 1);
    const limitNum = Math.min(50, Math.max(1, filters.limit || 10));
    const skip = (pageNum - 1) * limitNum;

    const query = buildLeadQuery(filters, req.user!.id, req.user!.role);
    const sortOrder = sort === 'oldest' ? 1 : -1;

    const [leads, total] = await Promise.all([
      Lead.find(query)
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(limitNum)
        .populate('createdBy', 'name email')
        .lean(),
      Lead.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    sendSuccess(res, leads, 'Leads fetched successfully', 200, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    });
  } catch (error) {
    next(error);
  }
};

export const getLeadById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id).populate('createdBy', 'name email');
    if (!lead) {
      sendError(res, 'Lead not found', 404);
      return;
    }

    if (
      req.user!.role === 'sales' &&
      lead.createdBy.toString() !== req.user!.id
    ) {
      sendError(res, 'Access denied', 403);
      return;
    }

    sendSuccess(res, lead, 'Lead fetched');
  } catch (error) {
    next(error);
  }
};

export const createLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, status, source, notes } = req.body;

    const lead = await Lead.create({
      name,
      email,
      status: status || 'New',
      source,
      notes,
      createdBy: req.user!.id,
    });

    sendSuccess(res, lead, 'Lead created successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const updateLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      sendError(res, 'Lead not found', 404);
      return;
    }

    if (
      req.user!.role === 'sales' &&
      lead.createdBy.toString() !== req.user!.id
    ) {
      sendError(res, 'Access denied', 403);
      return;
    }

    const { name, email, status, source, notes } = req.body;
    const updated = await Lead.findByIdAndUpdate(
      req.params.id,
      { name, email, status, source, notes },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    sendSuccess(res, updated, 'Lead updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      sendError(res, 'Lead not found', 404);
      return;
    }

    if (req.user!.role === 'sales' && lead.createdBy.toString() !== req.user!.id) {
      sendError(res, 'Access denied', 403);
      return;
    }

    await Lead.findByIdAndDelete(req.params.id);
    sendSuccess(res, null, 'Lead deleted successfully');
  } catch (error) {
    next(error);
  }
};

export const exportLeadsCSV = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status, source, search } = req.query as Record<string, string>;

    const filters: LeadFilters = {
      status: status as LeadStatus,
      source: source as LeadSource,
      search,
    };

    const query = buildLeadQuery(filters, req.user!.id, req.user!.role);
    const leads = await Lead.find(query).populate('createdBy', 'name email').lean();

    const headers = ['Name', 'Email', 'Status', 'Source', 'Notes', 'Created By', 'Created At'];
    const rows = leads.map((lead) => {
      const createdBy = lead.createdBy as { name?: string; email?: string } | null;
      return [
        `"${lead.name}"`,
        `"${lead.email}"`,
        `"${lead.status}"`,
        `"${lead.source}"`,
        `"${lead.notes || ''}"`,
        `"${createdBy?.name || ''}"`,
        `"${new Date(lead.createdAt).toISOString()}"`,
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

export const getLeadsStats = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const matchQuery: Record<string, unknown> =
      req.user!.role === 'sales'
        ? { createdBy: new mongoose.Types.ObjectId(req.user!.id) }
        : {};

    const stats = await Lead.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const sourceStats = await Lead.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$source',
          count: { $sum: 1 },
        },
      },
    ]);

    const total = await Lead.countDocuments(matchQuery);

    sendSuccess(res, { statusBreakdown: stats, sourceBreakdown: sourceStats, total }, 'Stats fetched');
  } catch (error) {
    next(error);
  }
};
