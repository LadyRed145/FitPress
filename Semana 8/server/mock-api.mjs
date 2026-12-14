import { createServer } from 'node:http';
import { catalog, findWorkout } from '../shared/workouts.js';
import { planResponse } from '../shared/plan-contract.js';
async function readJson(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 16384) throw new RangeError('Solicitud demasiado grande.');
  }
  return JSON.parse(body);
}
const server = createServer(async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8'
    });
    res.end(JSON.stringify(body));
  };
  const {
    method,
    url
  } = req;
  if (method === 'GET' && url === '/api/workouts') return send(200, catalog);
  try {
    if (method === 'POST' && url === '/graphql') {
      const {
        operationName,
        variables
      } = await readJson(req);
      if (operationName !== 'WorkoutDetail') return send(400, {
        errors: [{
          message: 'Operación no disponible'
        }]
      });
      return send(200, {
        data: {
          workout: findWorkout(variables?.id)
        }
      });
    }
    if (method === 'POST' && url === '/api/plan') {
      const result = planResponse(method, null, await readJson(req));
      return send(result.status, result.body);
    }
    const match = /^\/api\/plan\/([^/]+)$/.exec(url || '');
    if (match && (method === 'PATCH' || method === 'DELETE')) {
      const result = planResponse(method, decodeURIComponent(match[1]), method === 'PATCH' ? await readJson(req) : null);
      return send(result.status, result.body);
    }
  } catch (error) {
    const status = error instanceof RangeError ? 413 : 400;
    const message = status === 413 ? 'Solicitud demasiado grande.' : 'Solicitud inválida.';
    return send(status, url === '/graphql' ? {
      errors: [{
        message
      }]
    } : {
      message
    });
  }
  return send(404, {
    message: 'Recurso no encontrado'
  });
});
server.listen(Number(process.env.FITPRESS_MOCK_PORT || 4174), '127.0.0.1', () => console.log(`FitPress mock API: http://127.0.0.1:${server.address().port}`));
