import { uploadImage } from "../services/api";
import { useMutation } from "@tanstack/react-query";

export const useCapture = () => {
  const { mutate, isPending, isError, data } = useMutation({
    mutationKey: ["capture"],
    mutationFn: uploadImage,
  });

  return { mutate, isPending, isError, data };
};
