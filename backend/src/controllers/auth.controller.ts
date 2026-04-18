import { Request, Response } from "express";
import { sendOtpService, verifyOtpService } from "../services/otp.service.js";
import { AppError } from "../errors/AppError.js";

export const sendOtp = async (req: Request, res: Response) => {
  const { identifier } = req.body;

  if (!identifier) {
    return res.status(400).json({ error: "identifier is required" });
  }

  const result = await sendOtpService(identifier);

  res.json(result);
};

export const verifyOtp = async (req: Request, res: Response) => {
  const { identifier, otp } = req.body;
  if (!identifier || !otp) {
    throw new AppError("Identifier and otp are required", 400);
  }

  const result = await verifyOtpService(identifier, otp);
  res.json(result);
};
