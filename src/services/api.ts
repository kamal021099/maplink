/* eslint-disable @typescript-eslint/no-explicit-any */
export const uploadImage = (formData: FormData): Promise<any> => {
  return new Promise((resolve, reject) => {
    fetch(`https://api.cloudinary.com/v1_1/kamal021099/image/upload`, {
      method: "POST",
      body: formData,
    })
      .then(async (response) => {
        if (!response.ok) {
          reject(new Error("Failed to upload image"));
        } else {
          const res = await response.json();
          resolve(res);
        }
      })
      .catch((error) => {
        reject(error);
      });
  });
};
