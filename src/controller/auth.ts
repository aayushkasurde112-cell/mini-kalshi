import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserModel } from "../model/schema";
import { SignupSchema, SigninSchema, OnrampSchema } from "../types/auth";
import {CreateMarketSchema} from "../types/market";
import {marketModel} from "../model/marketModel"
import { WalletEvent } from "../model/walletEvents";
const JWT_SECRET = process.env.JWT_SECRET!;

export async function signup(req: Request, res: Response) {
  const {success, data} = SignupSchema.safeParse(req.body)

    if (!success) {
        res.status(411).json({message: "Incorrect inputs"})
        return;
    }

    const userExists = await UserModel.findOne({
        username: data.username
    })

    if (userExists) {
        res.status(412).json({
            message: "User already exists with this username"
        })
        return 
    }
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const response = await UserModel.create({
        username: data.username,
        password: hashedPassword
    })

    res.status(200).json({
        id: response._id
    });
}

export async function signin(req: Request, res: Response) {
  const parsedData = SigninSchema.safeParse(req.body);

    if(!parsedData.success){
        res.status(401).json({
            message:"Invalid inputs"
        });
        return;
    }

    const {username, password} = parsedData.data;

    const user = await UserModel.findOne({
        username : username
    });

    if(!user){
        res.status(401).json({
            message:"Invalid username or password"
        });
        return;
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );
    if (!isPasswordValid) {
        res.status(401).json({
            message: "Invalid username or password"
        });
        return;
    }

    const token = jwt.sign(
        { userId: user._id.toString() },
        JWT_SECRET
    );

    res.status(200).json({
        token
    });
}

export async function getProfile(req: Request, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({
        message: "Unauthorized",
      });
      return;
    }

    const user = await UserModel.findById(userId).select("-password");

    if (!user) {
      res.status(404).json({
        message: "User not found",
      });
      return;
    }

    res.status(200).json({
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
}

export async function onramp(req: Request, res: Response) {
    try{
        const parsedData = OnrampSchema.safeParse(req.body);
        if(!parsedData.success){
            return res.status(401).json({
                message:"Invalid amount"
            })
        }

        const{ amount } = parsedData.data;
        const userId = req.userId;

        if (!userId) {
            res.status(401).json({
            message: "Unauthorized",
            });
            return;
        };

        const user = await UserModel.findByIdAndUpdate(
            req.userId,
            { $inc: { balance: amount } },
            { new: true }
        );

        if (!user) {
            res.status(404).json({
            message: "User not found",
        });
        return;
        }

        await WalletEvent.create({
            userId: userId,
            tx_type: "onramp",
            amount: amount,
        });

        res.status(200).json({
            balance: user.balance,
        });
    } catch (error) {
        res.status(500).json({
        message: "Internal server error",
        });
    }
}

export async function createMarket(req: Request, res: Response) {
  const parsedData = CreateMarketSchema.safeParse(req.body);
  if (!parsedData.success) {
    res.status(411).json({ message: "Invalid inputs" });
    return;
  }

  const { data } = parsedData;

  if (data.expiry <= new Date()) {
    res.status(400).json({ message: "Expiry must be in the future" });
    return;
  }

  const user = await UserModel.findOneAndUpdate(
    { _id: req.userId, balance: { $gte: data.initialWager } },
    { $inc: { balance: -data.initialWager } },
    { new: true }
  );

  if (!user) {
    res.status(400).json({ message: "Insufficient balance" });
    return;
  }

  res.status(200).json({ message : "Successful" });
}


