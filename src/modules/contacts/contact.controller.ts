import { Request, Response } from 'express';
import { toContactResponse } from './contact.presenter';
import { contactIdParamsSchema, createContactSchema, updateContactSchema } from './contact.schemas';
import { ContactService } from './contact.service';

export class ContactController {
  constructor(private readonly service: ContactService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const data = createContactSchema.parse(req.body);
    const contact = await this.service.create(data);

    res.status(201).json(toContactResponse(contact));
  };

  list = async (_req: Request, res: Response): Promise<void> => {
    const contacts = await this.service.list();

    res.status(200).json(contacts.map(toContactResponse));
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const id = contactIdParamsSchema.parse(req.params);
    const data = updateContactSchema.parse(req.body);
    const contact = await this.service.update(id, data);

    res.status(200).json(toContactResponse(contact));
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    const id = contactIdParamsSchema.parse(req.params);
    await this.service.remove(id);

    res.status(204).send();
  };
}
