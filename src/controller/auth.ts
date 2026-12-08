import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserModel } from "../model/schema";
import { SignupSchema, SigninSchema } from "../types/types";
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