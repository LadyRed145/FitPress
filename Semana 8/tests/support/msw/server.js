import { setupServer } from 'msw/node';
import { http, graphql, HttpResponse } from 'msw';
import { catalog, findWorkout } from '../../../shared/workouts.js';
import { planResponse } from '../../../shared/plan-contract.js';
const respond = result => HttpResponse.json(result.body, {
  status: result.status
});
export const server = setupServer(http.get('*/api/workouts', () => HttpResponse.json(catalog)), graphql.query('WorkoutDetail', ({
  variables
}) => HttpResponse.json({
  data: {
    workout: findWorkout(variables.id)
  }
})), http.post('*/api/plan', async ({
  request
}) => respond(planResponse('POST', null, await request.json()))), http.patch('*/api/plan/:id', async ({
  params,
  request
}) => respond(planResponse('PATCH', params.id, await request.json()))), http.delete('*/api/plan/:id', ({
  params
}) => respond(planResponse('DELETE', params.id))));
