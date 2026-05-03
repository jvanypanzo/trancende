const API_URL = import.meta.env.VITE_API_URL || '';

interface GraphQLRequest {
  query: string;
  variables?: Record<string, any>;
}

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

export async function graphqlRequest<T>(
  query: string,
  variables?: Record<string, any>,
  token?: string,
): Promise<T> {
  if (!API_URL) {
    throw new Error('VITE_API_URL não definido');
  }

  const response = await fetch(`${API_URL}/graphql`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      query,
      variables: variables ?? {},
    } as GraphQLRequest),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');

    console.error('HTTP ERROR:', {
      status: response.status,
      statusText: response.statusText,
      body: errorText,
    });

    throw new Error(
      `HTTP ${response.status}: ${response.statusText}`
    );
  }

  // 🔴 validar content-type
  const contentType = response.headers.get('content-type');

  if (!contentType?.includes('application/json')) {
    const text = await response.text().catch(() => '');

    console.error('INVALID RESPONSE (not JSON):', text);

    throw new Error('Backend não retornou JSON válido');
  }

  let json: GraphQLResponse<T>;

  try {
    json = await response.json();
  } catch (err) {
    console.error('JSON PARSE ERROR:', err);
    throw new Error('Erro ao fazer parse da resposta GraphQL');
  }

  if (json.errors?.length) {
    console.error('GRAPHQL ERRORS:', json.errors);

    throw new Error(
      json.errors[0]?.message || 'Erro no GraphQL'
    );
  }

  if (!('data' in json)) {
    console.error('RESPOSTA INESPERADA:', json);
    throw new Error('Resposta GraphQL inválida');
  }

  return json.data as T;
}