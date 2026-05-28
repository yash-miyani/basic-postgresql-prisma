import express from "express";

import { authMiddleware } from "../middleware/authMiddleware.js";

import {
  handleAddToWatchList,
  handleRemoveFromWatchList,
  handleUpdateWatchListItem,
} from "../controllers/watchListController.js";
import { addToWatchListSchema } from "../validators/watchlistValidators.js";
import { validateRequest } from "../middleware/validateRequest.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", validateRequest(addToWatchListSchema), handleAddToWatchList);

// {{baseUrl}}/watchlist/:id
router.put("/:id", handleUpdateWatchListItem);

// {{baseUrl}}/watchlist/:id
router.delete("/:id", handleRemoveFromWatchList);

export default router;
