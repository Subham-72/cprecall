import mongoose from "mongoose";
import Problem from "../models/Problem.js";
import ProblemMastery from "../models/ProblemMastery.js";
import PatternMastery from "../models/PatternMastery.js";
import AcceptedSolution from "../models/AcceptedSolution.js";
import FSRSState from "../models/FSRSState.js";

/**
 * GET /api/problems
 * Get problem library with user-specific state
 * Supports filtering by: difficulty, pattern, status, search
 * Supports pagination: limit, offset
 */
export const getProblems = async (req, res, next) => {
  try {
    const {
      difficulty,
      pattern,
      status,
      search,
      limit = 20,
      offset = 0,
    } = req.query;
    const userId = req.user.userId;

    // Build filter
    let filter = {};
    if (difficulty) filter.difficulty = difficulty;
    if (pattern) filter.patterns = pattern;
    if (search) filter.title = { $regex: search, $options: "i" };

    // Get problems
    let problems = await Problem.find(filter)
      .skip(parseInt(offset))
      .limit(parseInt(limit));

    // Get user's problem masteries for this page
    const problemIds = problems.map((p) => p._id);
    const masteries = await ProblemMastery.find({
      userId,
      problemId: { $in: problemIds },
    });

    const masteriesByProblemId = {};
    masteries.forEach((m) => {
      masteriesByProblemId[m.problemId] = m;
    });

    // Get FSRS states
    const fsrsStates = await FSRSState.find({
      userId,
      problemId: { $in: problemIds },
    });

    const fsrsByProblemId = {};
    fsrsStates.forEach((f) => {
      fsrsByProblemId[f.problemId] = f;
    });

    // Combine and filter by status if needed
    let combined = problems.map((p) => ({
      id: p._id,
      leetcodeId: p.leetcodeId,
      title: p.title,
      titleSlug: p.titleSlug,
      difficulty: p.difficulty,
      patterns: p.patterns,
      userState: masteriesByProblemId[p._id]
        ? {
            solved: true,
            mastery: masteriesByProblemId[p._id].mastery,
            reviewDue:
              fsrsByProblemId[p._id] &&
              new Date(fsrsByProblemId[p._id].nextReviewDate) <= new Date(),
          }
        : {
            solved: false,
            mastery: null,
            reviewDue: false,
          },
    }));

    // Apply status filter after combining
    if (status === "solved") {
      combined = combined.filter((p) => p.userState.solved);
    } else if (status === "unsolved") {
      combined = combined.filter((p) => !p.userState.solved);
    } else if (status === "recall") {
      combined = combined.filter((p) => p.userState.reviewDue);
    }

    // Get total count for pagination
    const totalQuery = {};
    if (difficulty) totalQuery.difficulty = difficulty;
    if (pattern) totalQuery.patterns = pattern;
    if (search) totalQuery.title = { $regex: search, $options: "i" };
    const total = await Problem.countDocuments(totalQuery);

    res.status(200).json({
      problems: combined,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/problems/:id
 * Get problem details with user-specific data
 */
export const getProblem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid problem ID format" });
    }

    // Get problem
    const problem = await Problem.findById(id);
    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    // Get user's mastery for this problem
    const mastery = await ProblemMastery.findOne({
      userId,
      problemId: id,
    });

    // Get accepted solution and analysis
    const acceptedSolution = await AcceptedSolution.findOne({
      userId,
      problemId: id,
    });

    // Get FSRS state
    const fsrsState = await FSRSState.findOne({
      userId,
      problemId: id,
    });

    // Get pattern masteries for each pattern on this problem
    const patternsWithMastery = [];
    for (const patternName of problem.patterns) {
      const patternMastery = await PatternMastery.findOne({
        userId,
        pattern: patternName,
      });

      patternsWithMastery.push({
        name: patternName,
        cumulativeMastery: patternMastery?.mastery ?? 0,
        totalProblems: patternMastery?.totalProblemsAttempted ?? 0,
        solvedProblems: patternMastery?.totalProblemsSolved ?? 0,
      });
    }

    res.status(200).json({
      problem: {
        id: problem._id,
        leetcodeId: problem.leetcodeId,
        title: problem.title,
        titleSlug: problem.titleSlug,
        difficulty: problem.difficulty,
        patterns: problem.patterns,
      },
      userState: mastery
        ? {
            solved: true,
            mastery: mastery.mastery,
            masteryBreakdown: mastery.components,
            solvingData: {
              timeTakenSeconds: mastery.totalTimeSeconds,
              timeTaken: mastery.totalTimeSeconds ? `${Math.floor(mastery.totalTimeSeconds / 60)}m ${mastery.totalTimeSeconds % 60}s` : "—",
              submissions: mastery.totalSubmissions,
              hintsUsed: mastery.hintsUsedCount,
              runtime: acceptedSolution?.runtime != null ? `${acceptedSolution.runtime} ms` : "—",
              memory: acceptedSolution?.memory != null ? `${acceptedSolution.memory} MB` : "—",
              solvedAt: mastery.solvedAt,
            },
            acceptedSolution: acceptedSolution
              ? {
                  language: acceptedSolution.language,
                  runtime: acceptedSolution.runtime,
                  memory: acceptedSolution.memory,
                  code: acceptedSolution.code,
                  analysis: acceptedSolution.analysisResult,
                }
              : null,
            fsrs: fsrsState
              ? {
                  rating: fsrsState.rating,
                  nextReviewDate: fsrsState.nextReviewDate,
                  interval: fsrsState.intervalDays,
                  intervalDays: fsrsState.intervalDays,
                  easeFactor: fsrsState.easeFactor ?? 2.5,
                  reviewDue: fsrsState.nextReviewDate <= new Date(),
                }
              : null,
            patternsWithMastery,
          }
        : null,
    });
  } catch (error) {
    next(error);
  }
};
