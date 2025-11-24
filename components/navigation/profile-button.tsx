"use client"

import * as React from "react"
import { LuLogOut, LuUser } from "react-icons/lu"

import { signOut } from "@/store/slices/auth-slice"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { selectUserInfo } from "@/store/slices/auth-slice"
import { buttonVariants } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function ProfileButton() {
    const dispatch = useAppDispatch()
    const userInfo = useAppSelector(selectUserInfo)

    const handleSignOut = () => {
        dispatch(signOut())
    }

    if (!userInfo) return null

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className={buttonVariants({ variant: "outline", size: "icon" })}
                aria-label="Open user profile menu"
                title="User profile"
            >
                <LuUser className="h-[1.1rem] w-[1.1rem]" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Account Information</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="px-2 py-1.5 text-sm">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                            <span className="text-muted-foreground font-medium">Username:</span>
                            <span className="font-mono text-xs">{userInfo.username}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-muted-foreground font-medium">ID:</span>
                            <span className="font-mono text-xs">{userInfo.sub}</span>
                        </div>
                    </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Roles</DropdownMenuLabel>
                <div className="px-2 py-1.5">
                    {userInfo.authorities.length > 0 ? (
                        <ul className="flex flex-col gap-1">
                            {userInfo.authorities.map((role) => (
                                <li key={role} className="text-muted-foreground text-xs font-mono">
                                    • {role}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <span className="text-muted-foreground text-xs">No roles assigned</span>
                    )}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
                    <LuLogOut />
                    Sign Out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
