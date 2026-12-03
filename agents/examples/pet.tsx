import { PET_FOR_PRODUCT, petDrawing } from "@/lib/pet"

// Each product has its own pet, in the look the product chose. AimyPet draws it; this gives the drawing itself.
export const salesPet = petDrawing(PET_FOR_PRODUCT.sales, "sticker")
