// src/controllers/showController.js
const showService = require('../services/showService');
const { validationResult } = require('express-validator');

class ShowController {
  // Create a new show
  async createShow(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      const show = await showService.createShow(req.body);
      
      res.status(201).json({
        success: true,
        message: 'Show created successfully with seats generated',
        data: show
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get show by ID
  async getShow(req, res) {
    try {
      const show = await showService.getShowById(req.params.id);
      
      if (!show) {
        return res.status(404).json({
          success: false,
          message: 'Show not found'
        });
      }

      res.status(200).json({
        success: true,
        data: show
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get available shows with filters
  async getAvailableShows(req, res) {
    try {
      const filters = {
        movieId: req.query.movieId,
        showDate: req.query.showDate,
        screenNumber: req.query.screenNumber,
        format: req.query.format,
        language: req.query.language
      };

      const shows = await showService.getAvailableShows(filters);

      res.status(200).json({
        success: true,
        count: shows.length,
        data: shows
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Update show status
  async updateShowStatus(req, res) {
    try {
      const { status } = req.body;
      const show = await showService.updateShowStatus(req.params.id, status);

      if (!show) {
        return res.status(404).json({
          success: false,
          message: 'Show not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Show status updated successfully',
        data: show
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get show occupancy
  async getShowOccupancy(req, res) {
    try {
      const occupancy = await showService.getShowOccupancy(req.params.id);

      res.status(200).json({
        success: true,
        data: occupancy
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Delete show
  async deleteShow(req, res) {
    try {
      const show = await showService.deleteShow(req.params.id);

      if (!show) {
        return res.status(404).json({
          success: false,
          message: 'Show not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Show cancelled successfully',
        data: show
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new ShowController();