import express from 'express';
import { AnalyticsService } from '../services/AnalyticsService.js';

const router = express.Router();
const analyticsService = new AnalyticsService();

/**
 * GET /api/analytics/dashboard
 * Get overall dashboard statistics
 */
router.get('/dashboard', async (req, res) => {
  try {
    const dashboard = await analyticsService.getDashboardOverview();
    res.json(dashboard);
  } catch (error) {
    console.error('Error getting dashboard:', error);
    res.status(500).json({ error: 'Failed to get dashboard data' });
  }
});

/**
 * GET /api/analytics/m2/:id
 * Get completion data for a specific M2
 */
router.get('/m2/:id', async (req, res) => {
  try {
    const m2Id = parseInt(req.params.id);
    const data = await analyticsService.getM2Completion(m2Id);
    
    if (!data) {
      return res.status(404).json({ error: 'M2 not found' });
    }
    
    res.json(data);
  } catch (error) {
    console.error('Error getting M2 completion:', error);
    res.status(500).json({ error: 'Failed to get M2 data' });
  }
});

/**
 * GET /api/analytics/m1/:id
 * Get completion data for a specific M1
 */
router.get('/m1/:id', async (req, res) => {
  try {
    const m1Id = parseInt(req.params.id);
    const data = await analyticsService.getM1Completion(m1Id);
    
    if (!data) {
      return res.status(404).json({ error: 'M1 not found' });
    }
    
    res.json(data);
  } catch (error) {
    console.error('Error getting M1 completion:', error);
    res.status(500).json({ error: 'Failed to get M1 data' });
  }
});

/**
 * GET /api/analytics/csa/:id
 * Get completion data for a specific CSA
 */
router.get('/csa/:id', async (req, res) => {
  try {
    const csaId = parseInt(req.params.id);
    const data = await analyticsService.getCSACompletion(csaId);
    
    if (!data) {
      return res.status(404).json({ error: 'CSA not found' });
    }
    
    res.json(data);
  } catch (error) {
    console.error('Error getting CSA completion:', error);
    res.status(500).json({ error: 'Failed to get CSA data' });
  }
});

/**
 * GET /api/analytics/certifications
 * Get completion statistics for all certifications
 */
router.get('/certifications', async (req, res) => {
  try {
    const data = await analyticsService.getAllCertificationCompletions();
    res.json(data);
  } catch (error) {
    console.error('Error getting certification completions:', error);
    res.status(500).json({ error: 'Failed to get certification data' });
  }
});

/**
 * GET /api/analytics/certification/:id
 * Get completion statistics for a specific certification
 */
router.get('/certification/:id', async (req, res) => {
  try {
    const certId = parseInt(req.params.id);
    const data = await analyticsService.getCertificationCompletion(certId);
    
    if (!data) {
      return res.status(404).json({ error: 'Certification not found' });
    }
    
    res.json(data);
  } catch (error) {
    console.error('Error getting certification completion:', error);
    res.status(500).json({ error: 'Failed to get certification data' });
  }
});

export default router;
