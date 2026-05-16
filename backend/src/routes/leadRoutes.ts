import { Router } from 'express';
import {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  exportLeadsCSV,
  getLeadsStats,
} from '../controllers/leadController';
import { authenticate, authorize } from '../middleware/auth';
import { leadValidation } from '../middleware/validation';

const router = Router();

router.use(authenticate);

router.get('/', getLeads);
router.get('/export/csv', exportLeadsCSV);
router.get('/stats', getLeadsStats);
router.get('/:id', getLeadById);
router.post('/', leadValidation, createLead);
router.put('/:id', updateLead);
router.delete('/:id', authorize('admin', 'sales'), deleteLead);

export default router;
