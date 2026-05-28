import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/generateToken.js";
import catchAsync from "../utils/catchAsync.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

const handleRegister = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return next(new ApiError(400, "Please provide name, email and password"));
  }

  // Check if user already exists
  const userExists = await prisma.user.findUnique({
    where: { email: email },
  });

  if (userExists) {
    return next(new ApiError(404, "User already exists with this email"));
  }

  // Hash Password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create User
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
    },
  });

  // Generate JWT Token
  const token = generateToken(user.id, res);

  return res.status(201).json(
    new ApiResponse(201, "User create successfully", {
      user: {
        id: user.id,
        name: name,
        email: email,
      },
      token,
    }),
  );
});

const handleLogin = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ApiError(400, "Please provide email and password"));
  }

  // Check if user email exists in the table
  const user = await prisma.user.findUnique({
    where: { email: email },
  });

  if (!user) {
    return next(new ApiError(401, "Invalid email or password"));
  }

  // verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return next(new ApiError(401, "Invalid email or password"));
  }

  // Generate JWT Token
  const token = generateToken(user.id, res);

  return res.status(200).json(
    new ApiResponse(200, "User logged in successfully", {
      user: {
        id: user.id,
        email: email,
      },
      token,
    }),
  );
});

const handleLogout = catchAsync(async (req, res, next) => {
  res.cookie("jwt", "", {
    httpOnly: true,
    expires: new Date(0),
  });
  return res
    .status(200)
    .json(new ApiResponse(200, "User logged out successfully"));
});

export { handleRegister, handleLogin, handleLogout };
