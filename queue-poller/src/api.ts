import ky from "ky";

export async function baseGetKyRequest<T>({
  searchParams,
  endpointUrl,
  headers,
}: {
  searchParams?: any;
  endpointUrl: string;
  headers?: any;
}) {
  return ky.get<T>(`${endpointUrl}`, {
    searchParams: {
      ...searchParams,
    },
    headers,
  });
}

export async function baseCreateKyRequest<T>({
  data,
  endpointUrl,
  headers,
}: {
  endpointUrl: string;
  data?: any;
  headers?: any;
}) {
  return ky.post<T>(`${endpointUrl}`, {
    json: data,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
}

export async function basePatchKyRequest<T>({
  data,
  endpointUrl,
  headers,
}: {
  data: any;
  endpointUrl: string;
  headers?: any;
}) {
  return ky.patch<T>(`${endpointUrl}`, {
    json: data,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
}

export async function baseDeleteKyRequest<T>({
  endpointUrl,
  headers,
}: {
  endpointUrl: string;
  headers?: any;
}) {
  return ky.delete<T>(`${endpointUrl}`, {
    headers,
  });
}
