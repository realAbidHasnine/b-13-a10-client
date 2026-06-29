import { jwtClient } from "better-auth/client/plugins"
import { inferAdditionalFields } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
    baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || (typeof window !== "undefined" ? window.location.origin : (process.env.BETTER_AUTH_URL || "http://localhost:3000")),
    plugins: [
        jwtClient(),
        inferAdditionalFields({
            user: {
                role: { type: "string" },
                status: { type: "string" },
                bloodGroup: { type: "string" },
                district: { type: "string" },
                upazila: { type: "string" }
            }
        })
    ]
})