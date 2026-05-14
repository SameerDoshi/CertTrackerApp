import express from 'express';
import { CSARepository, CertificationRepository } from '../repositories/index.js';

const router = express.Router();
const csaRepo = new CSARepository();
const certRepo = new CertificationRepository();

/**
 * GET /api/csas
 * Get all CSAs
 */
router.get('/', async (req, res) => {
  try {
    const csas = await csaRepo.findAll();
    res.json(csas.map(csa => csa.toJSON()));
  } catch (error) {
    console.error('Error getting CSAs:', error);
    res.status(500).json({ error: 'Failed to get CSAs' });
  }
});

/**
 * GET /api/csas/:id
 * Get CSA by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const csa = await csaRepo.findById(parseInt(req.params.id));
    if (!csa) {
      return res.status(404).json({ error: 'CSA not found' });
    }
    res.json(csa.toJSON());
  } catch (error) {
    console.error('Error getting CSA:', error);
    res.status(500).json({ error: 'Failed to get CSA' });
  }
});

/**
 * POST /api/csas
 * Create new CSA
 */
router.post('/', async (req, res) => {
  try {
    const { name, qualifier, m1Id } = req.body;
    
    if (!name || !qualifier || !m1Id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const csa = await csaRepo.create(name, qualifier, m1Id);
    res.status(201).json(csa.toJSON());
  } catch (error) {
    console.error('Error creating CSA:', error);
    res.status(500).json({ error: 'Failed to create CSA' });
  }
});

/**
 * PUT /api/csas/:id
 * Update CSA
 */
router.put('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, qualifier, m1Id } = req.body;
    
    if (!name || !qualifier || !m1Id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const success = await csaRepo.update(id, name, qualifier, m1Id);
    if (!success) {
      return res.status(404).json({ error: 'CSA not found' });
    }
    
    const csa = await csaRepo.findById(id);
    res.json(csa.toJSON());
  } catch (error) {
    console.error('Error updating CSA:', error);
    res.status(500).json({ error: 'Failed to update CSA' });
  }
});

/**
 * DELETE /api/csas/:id
 * Delete CSA
 */
router.delete('/:id', async (req, res) => {
  try {
    const success = await csaRepo.delete(parseInt(req.params.id));
    if (!success) {
      return res.status(404).json({ error: 'CSA not found' });
    }
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting CSA:', error);
    res.status(500).json({ error: 'Failed to delete CSA' });
  }
});

/**
 * POST /api/csas/:id/certifications/:certId
 * Add certification to CSA
 */
router.post('/:id/certifications/:certId', async (req, res) => {
  try {
    const csaId = parseInt(req.params.id);
    const certId = parseInt(req.params.certId);
    
    const success = await csaRepo.addCertification(csaId, certId);
    if (!success) {
      return res.status(404).json({ error: 'CSA or Certification not found' });
    }
    
    res.status(200).json({ message: 'Certification added' });
  } catch (error) {
    console.error('Error adding certification:', error);
    res.status(500).json({ error: 'Failed to add certification' });
  }
});

/**
 * DELETE /api/csas/:id/certifications/:certId
 * Remove certification from CSA
 */
router.delete('/:id/certifications/:certId', async (req, res) => {
  try {
    const csaId = parseInt(req.params.id);
    const certId = parseInt(req.params.certId);
    
    const success = await csaRepo.removeCertification(csaId, certId);
    if (!success) {
      return res.status(404).json({ error: 'Certification not found for this CSA' });
    }
    
    res.status(204).send();
  } catch (error) {
    console.error('Error removing certification:', error);
    res.status(500).json({ error: 'Failed to remove certification' });
  }
});

export default router;
