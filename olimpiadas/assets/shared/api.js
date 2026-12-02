                                                        

const API_BASE = '/olimpiadas/api';

export class ApiClientError extends Error {
           status        ;

  constructor(status        , message        ) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest   (
  path        ,
  options                                      = {}
)             {
  const res = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? 'GET',
    credentials: 'same-origin',
    headers: options.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  let payload               ;
  try {
    payload = (await res.json())                 ;
  } catch {
    throw new ApiClientError(res.status, `Respuesta inválida del servidor (HTTP ${res.status}).`);
  }

  if (!res.ok || !payload.ok) {
    const errMsg = !payload.ok ? payload.error : `Error HTTP ${res.status}`;
    throw new ApiClientError(res.status, errMsg);
  }

  return payload.data;
}


//# sourceURL=/home/marketingjh/Descargas/proyecto-automatizacion/olimpiadas/client/shared/api.ts