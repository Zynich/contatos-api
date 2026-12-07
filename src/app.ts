import express, { Express } from 'express';
import { ContactController } from './modules/contacts/contact.controller';
import { ContactRepository } from './modules/contacts/contact.repository';
import { createContactRouter } from './modules/contacts/contact.routes';
import { ContactService } from './modules/contacts/contact.service';
import { errorHandler, notFoundHandler } from './shared/http/error-handler';

export interface AppDependencies {
  contactRepository: ContactRepository;
}

export function createApp({ contactRepository }: AppDependencies): Express {
  const contactController = new ContactController(new ContactService(contactRepository));
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });
  app.use('/contatos', createContactRouter(contactController));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
