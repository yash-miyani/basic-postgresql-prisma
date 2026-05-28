import { prisma } from "../config/db.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import catchAsync from "../utils/catchAsync.js";

const handleAddToWatchList = catchAsync(async (req, res, next) => {
  const { movieId, status, rating, notes } = req.body;

  if (!movieId) {
    return next(new ApiError(400, "Invalid email or password"));
  }

  // Verify movie exists
  const movie = await prisma.movie.findUnique({
    where: { id: movieId },
  });

  if (!movie) {
    return next(new ApiError(404, "Movie not found"));
  }

  // CHeck if already added
  const existingInWatchList = await prisma.watchlistItem.findUnique({
    where: {
      userId_movieId: {
        userId: req.user.id,
        movieId: movieId,
      },
    },
  });

  if (existingInWatchList) {
    return next(new ApiError(400, "Movie already in the watchlist"));
  }

  const watchlistItem = await prisma.watchlistItem.create({
    data: {
      userId: req.user.id,
      movieId,
      status: status || "PLANNED",
      rating,
      notes,
    },
  });

  return res
    .status(201)
    .json(new ApiResponse(201, "WatchList add successfully", watchlistItem));
});

/**
 * Update watchlist item
 * Updates status, rating, or notes
 * Ensures only owner can update
 * Requires protect middleware
 */
const handleUpdateWatchListItem = catchAsync(async (req, res, next) => {
  const { status, rating, notes } = req.body;

  // Find watchlist item and verify ownership
  const watchlistItem = await prisma.watchlistItem.findUnique({
    where: { id: req.params.id },
  });

  if (!watchlistItem) {
    return next(new ApiError(404, "Watchlist item not found"));
  }

  // Ensure only owner can update
  if (watchlistItem.userId !== req.user.id) {
    return next(new ApiError(403, "Not allowed to update this watchlist item"));
  }

  // Build update data
  const updateData = {};
  if (status !== undefined) updateData.status = status.toUpperCase();
  if (rating !== undefined) updateData.rating = rating;
  if (notes !== undefined) updateData.notes = notes;

  // Update watchlist item
  const updatedItem = await prisma.watchlistItem.update({
    where: { id: req.params.id },
    data: updateData,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, "WatchList updated successfully", updatedItem));
});

/**
 * Remove movie from watchlist
 * Deletes watchlist item
 * Ensures only owner can delete
 * Requires protect middleware
 */
const handleRemoveFromWatchList = catchAsync(async (req, res, next) => {
  // Find watchlist item and verify ownership
  const watchlistItem = await prisma.watchlistItem.findUnique({
    where: { id: req.params.id },
  });

  if (!watchlistItem) {
    return next(new ApiError(404, "Watchlist item not found"));
  }

  // Ensure only owner can delete
  if (watchlistItem.userId !== req.user.id) {
    return next(new ApiError(403, "Not allowed to update this watchlist item"));
  }

  await prisma.watchlistItem.delete({
    where: { id: req.params.id },
  });

  return res
    .status(200)
    .json(new ApiResponse(200, "Movie removed from watchlist", {}));
});

export {
  handleAddToWatchList,
  handleUpdateWatchListItem,
  handleRemoveFromWatchList,
};
