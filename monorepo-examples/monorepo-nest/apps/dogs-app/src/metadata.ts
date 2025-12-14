/* eslint-disable */
export default async () => {
    const t = {
        ["../../../libs/mongo-models/src/schemas/dog.schema"]: await import("../../../libs/mongo-models/src/schemas/dog.schema")
    };
    return { "@nestjs/swagger": { "models": [[import("./dtos/create-dog.dto"), { "CreateDogDto": { name: { required: true, type: () => String }, age: { required: true, type: () => Number }, breed: { required: true, type: () => String } } }]], "controllers": [[import("./dogs.controller"), { "DogsController": { "getDogs": { type: [t["../../../libs/mongo-models/src/schemas/dog.schema"].Dog] }, "createDog": { type: t["../../../libs/mongo-models/src/schemas/dog.schema"].Dog }, "removeDog": { type: Object } } }]] } };
};