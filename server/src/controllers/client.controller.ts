import { Request, Response } from "express";
import {
  createClient,
  getAllClients,
  getClientById,
  updateClient,
  deleteClient,
} from "../services/client.service";

export const createClientController = async (req: Request, res: Response) => {
  try {
    const client = await createClient(req.body);
    res.status(201).json(client);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getAllClientsController = async (_req: Request, res: Response) => {
  try {
    const clients = await getAllClients();
    res.status(200).json(clients);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getClientByIdController = async (
  req: Request<{ id: string }>,
  res: Response
    ) => {
        try {
            const client = await getClientById(req.params.id);
            res.status(200).json(client);
        } catch (error: any) {
            res.status(404).json({ message: error.message });
        }
    };

export const updateClientController = async (
  req: Request<{ id: string }>,
  res: Response
    ) => {
        try {
            const updatedClient = await updateClient(req.params.id, req.body);
            res.status(200).json(updatedClient);
        } catch (error: any) {
            if (error.message === "Client not found") {
            return res.status(404).json({ message: error.message });
            }

            res.status(400).json({ message: error.message });
        }
    };

export const deleteClientController = async (
  req: Request<{ id: string }>,
  res: Response
    ) => {
        try {
            const result = await deleteClient(req.params.id);
            res.status(200).json(result);
        } catch (error: any) {
            res.status(404).json({ message: error.message });
        }
    };