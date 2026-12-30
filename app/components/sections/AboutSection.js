"use client";

import Link from "next/link";
import { InstagramLink } from "@/components/ui/InstagramLink";

export default function AboutSection({ conventionName }) {
    return (
        <>
            <section className="mx-auto max-w-4xl px-2 pt-12">
                <p className="eyebrow mb-3">The Game</p>
                <h2 className="font-display text-3xl font-bold sm:text-4xl">
                    Welcome to the Cosplay Hunt!
                </h2>

                <div className="mt-6 space-y-4 text-parchment/70">
                    <p>
                        {conventionName ? "Today you are going" : "Go"} on a quest to find as many
                        cosplayers as possible at {conventionName || "a convention"}.
                    </p>
                    <p>
                        Sign up and jump into the world where you are a Hunter. Look for other participating
                        cosplayers and exchange personal codes to score points.
                    </p>
                    <p>
                        Show off your cosplay, make new friends, and have a wonderful time at the convention!
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-4xl px-2 pb-10 pt-12">
                <p className="eyebrow mb-3">The Rules</p>
                <h2 className="font-display text-3xl font-bold sm:text-4xl">
                    Game rules
                </h2>

                <div className="mt-6 space-y-4 text-parchment/70">
                    <p>
                        When you play our game, please always remember to follow these rules:
                    </p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li>
                            <strong>Respect other Hunters:</strong> Always be polite and respectful to other Hunters.
                        </li>
                        <li>
                            <strong>Cosplay is not consent:</strong> Please do not touch or harass other Hunters. Always ask for permission before taking photos.
                        </li>
                    </ul>
                </div>

                <div className="mt-12 border-t border-parchment/10 pt-6 text-center">
                    <InstagramLink />
                </div>
            </section>

            {/* <section className="mx-auto max-w-4xl px-6 py-2">
                <div className="card-shell">
                    <p className="eyebrow mb-3">Who are we?</p>
                    <h2 className="font-display text-3xl font-bold sm:text-4xl">
                        Dynamo Cosplay Nexus
                    </h2>

                    <img
                        src="https://hyzullnybsghptluvbrw.supabase.co/storage/v1/object/public/dcn-branding/dcn_logo_sticker.png"
                        alt="Dynamo Cosplay Nexus Logo"
                        className="mx-auto block h-auto w-4/5"
                    />

                    <div className="mt-6 space-y-4 text-parchment/70">
                        <p>
                            The Dynamo Cosplay Nexus is a cosplay community run by volunteers in collaboration with
                            Dynamo Eindhoven. We host monthly activities to create a safe space for cosplayers to
                            connect.
                        </p>

                        <div className="flex justify-center gap-6 pt-4">
                            <Link href="https://www.instagram.com/dynamocosplaynexus/" className="relative aspect-square flex-1">
                                <img
                                    src="https://hyzullnybsghptluvbrw.supabase.co/storage/v1/object/public/socials-icons/instagram.png"
                                    alt="Follow us on Instagram!"
                                    className="mx-auto block h-auto w-[70%] rounded-lg object-cover transition-opacity hover:opacity-80"
                                />
                            </Link>
                            <Link href="https://discord.gg/NTJjw5C6Ed" className="relative aspect-square flex-1">
                                <img
                                    src="https://hyzullnybsghptluvbrw.supabase.co/storage/v1/object/public/socials-icons/discord.png"
                                    alt="Join our Discord server!"
                                    className="mx-auto block h-auto w-[70%] rounded-lg object-cover transition-opacity hover:opacity-80"
                                />
                            </Link>
                        </div>
                    </div>
                </div>
            </section> */}
        </>
    );
}