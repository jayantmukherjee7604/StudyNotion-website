import { toast } from "react-hot-toast"
import { apiConnector } from "../apiConnector"
import { catalogData } from "../apis" // Make sure this file exports CATALOGPAGEDATA_API

export const getCatalogPageData = async (categoryId) => {
  const toastId = toast.loading("Loading...")
  let result = []

  try {
    // Debugging categoryId
    console.log("Sending categoryId to API:", categoryId)
    console.log("API endpoint URL:", catalogData.CATALOGPAGEDATA_API)

    if (!categoryId) {
      toast.error("No categoryId provided")
      toast.dismiss(toastId)
      return { success: false, message: "No categoryId provided" }
    }

    const response = await apiConnector(
      "POST",
      catalogData.CATALOGPAGEDATA_API,
      { categoryId }
    )

    if (!response?.data?.success) {
      throw new Error("Could not fetch category page data.")
    }

    result = response.data
  } catch (error) {
    console.error("CATALOGPAGEDATA_API API ERROR............", error?.response?.data || error)
    toast.error(error?.response?.data?.message || error.message)
    result = error?.response?.data
  }

  toast.dismiss(toastId)
  return result
}
