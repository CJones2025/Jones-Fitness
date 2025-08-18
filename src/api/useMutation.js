import { useState } from "react";
import { useApi } from "./ApiContext";

/**
 * Returns a function to mutate some data via the API, as well as some state
 * that tracks the response of that mutation request.
 */
export default function useMutation(method, resource, tagsToInvalidate) {
  const { request, invalidateTags } = useApi();

  const [data, setData] = useState();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const mutate = async (body, options = {}) => {
    setLoading(true);
    setError(null);
    try {
      const result = await request(options.resource || resource, {
        method,
        body: body ? JSON.stringify(body) : undefined, // DELETE may not need body
      });
      setData(result);
      invalidateTags(tagsToInvalidate);
      if (options.onSuccess) options.onSuccess(result);
    } catch (e) {
      console.error(e);
      setError(e.message);
      if (options.onError) options.onError(e);
    } finally {
      setLoading(false);
    }
  };

  return { mutate, data, loading, error };
}
