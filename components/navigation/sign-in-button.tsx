import Link from "next/link"
import { LuLogIn } from "react-icons/lu"

import { buttonVariants } from "@/components/ui/button"

export function SignInButton() {
    return (
        <Link
            href="/sign-in"
            className={buttonVariants({ variant: "outline", size: "icon" })}
            aria-label="Sign in to your account"
            title="Sign In"
        >
            <LuLogIn className="h-[1.1rem] w-[1.1rem]" />
        </Link>
    )
}
