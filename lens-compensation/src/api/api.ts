import ky from "ky";

export async function baseGetKyRequest<T>({
  searchParams,
  endpointUrl,
  headers,
}: {
  searchParams?: any;
  endpointUrl: string;
  headers?: any;
}): Promise<T> {
  const res = await ky.get<T>(`${endpointUrl}`, {
    searchParams: {
      ...searchParams,
    },
    headers,
  });
  return res.json();
}

export async function baseCreateKyRequest<T>({
  data,
  endpointUrl,
  headers,
}: {
  data: any;
  endpointUrl: string;
  headers?: any;
}): Promise<T> {
  const res = await ky.post<T>(`${endpointUrl}`, {
    json: data,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
  return res.json();
}

export async function basePatchKyRequest<T>({
  data,
  endpointUrl,
  headers,
}: {
  data: any;
  endpointUrl: string;
  headers?: any;
}): Promise<T> {
  const res = await ky.patch<T>(`${endpointUrl}`, {
    json: data,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
  return res.json();
}

export async function baseDeleteKyRequest<T>({
  endpointUrl,
  headers,
}: {
  endpointUrl: string;
  headers?: any;
}): Promise<T> {
  const res = await ky.delete<T>(`${endpointUrl}`, {
    headers,
  });
  return res.json();
}
