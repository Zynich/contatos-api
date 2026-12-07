import { Router } from 'express';
import { ContactController } from './contact.controller';

export function createContactRouter(controller: ContactController): Router {
  const router = Router();

  router.post('/', controller.create);
  router.get('/', controller.list);
  router.patch('/:id', controller.update);
  router.delete('/:id', controller.remove);

  return router;
}
