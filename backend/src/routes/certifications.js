import express from 'express';
import { CertificationRepository } from '../repositories/index.js';

const router = express.Router();
const certRepo = new CertificationRepository();

/**
 * GET /api/certifications
 * Get all certifications
 */
router.get('/', async (req, res) => {
  try {
    const certs = await certRepo.findAll();
    res.json(certs.map(cert => cert.toJSON()));
  } catch (error) {
    console.error('Error getting certifications:', error);
    res.status(500).json({ error: 'Failed to get certifications' });
  }
});

/**
 * GET /api/certifications/:id
 * Get certification by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const cert = await certRepo.findById(parseInt(req.params.id));
    if (!cert) {
      return res.status(404).json({ error: 'Certification not found' });
    }
    res.json(cert.toJSON());
  } catch (error) {
    console.error('Error getting certification:', error);
    res.status(500).json({ error: 'Failed to get certification' });
  }
});

/**
 * POST /api/certifications
 * Create new certification
 */
router.post('/', async (req, res) => {
  try {
    const { code, name, qualifiers = [] } = req.body;
    
    if (!code || !name) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const cert = await certRepo.create(code, name, qualifiers);
    res.status(201).json(cert.toJSON());
  } catch (error) {
    console.error('Error creating certification:', error);
    res.status(500).json({ error: 'Failed to create certification' });
  }
});

/**
 * PUT /api/certifications/:id
 * Update certification
 */
router.put('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { code, name, qualifiers = [] } = req.body;
    
    if (!code || !name) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const success = await certRepo.update(id, code, name, qualifiers);
    if (!success) {
      return res.status(404).json({ error: 'Certification not found' });
    }
    
    const cert = await certRepo.findById(id);
    res.json(cert.toJSON());
  } catch (error) {
    console.error('Error updating certification:', error);
    res.status(500).json({ error: 'Failed to update certification' });
  }
});

/**
 * DELETE /api/certifications/:id
 * Delete certification
 */
router.delete('/:id', async (req, res) => {
  try {
    const success = await certRepo.delete(parseInt(req.params.id));
    if (!success) {
      return res.status(404).json({ error: 'Certification not found' });
    }
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting certification:', error);
    res.status(500).json({ error: 'Failed to delete certification' });
  }
});

export default router;
