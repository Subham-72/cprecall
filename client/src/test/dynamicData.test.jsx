import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import Home from '../pages/Home/Home';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: {
    getDashboard: vi.fn(),
    getRecommendations: vi.fn(),
    submitReview: vi.fn(),
  }
}));

describe('Genuine Dynamic Data Behavior Verification', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('updates rendered values dynamically when backend response changes', async () => {
    // Initial State: 10 solved, 3 due, 65% mastery
    const initialDashboard = {
      stats: { totalSolved: 10, duePatternsCount: 3, patternsCovered: 4, totalPatterns: 15, averageMastery: 65 },
      todaysRevision: [
        { id: '1', leetcodeId: 1, title: 'Two Sum', titleSlug: 'two-sum', difficulty: 'Easy', masteryScore: 70, patternsWithMastery: [] }
      ],
      weakPatterns: [],
      strongPatterns: []
    };

    api.getDashboard.mockResolvedValueOnce(initialDashboard);
    api.getRecommendations.mockResolvedValueOnce({ recommendations: [] });

    const { unmount } = render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText('Two Sum')[0]).toBeInTheDocument();
    });

    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('65%')).toBeInTheDocument();
    expect(screen.getByText(/3 Reviews Due Today/i)).toBeInTheDocument();

    unmount();

    // Changed State: 11 solved, 7 due, 82% mastery (new solve session completed)
    const updatedDashboard = {
      stats: { totalSolved: 11, duePatternsCount: 7, patternsCovered: 5, totalPatterns: 15, averageMastery: 82 },
      todaysRevision: [
        { id: '2', leetcodeId: 2, title: 'Add Two Numbers', titleSlug: 'add-two-numbers', difficulty: 'Medium', masteryScore: 88, patternsWithMastery: [] }
      ],
      weakPatterns: [],
      strongPatterns: []
    };

    api.getDashboard.mockResolvedValueOnce(updatedDashboard);
    api.getRecommendations.mockResolvedValueOnce({ recommendations: [] });

    render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText('Add Two Numbers')[0]).toBeInTheDocument();
    });

    // Verify UI reflects the NEW backend values dynamically
    expect(screen.getByText('11')).toBeInTheDocument();
    expect(screen.getByText('82%')).toBeInTheDocument();
    expect(screen.getByText(/7 Reviews Due Today/i)).toBeInTheDocument();
  });
});
