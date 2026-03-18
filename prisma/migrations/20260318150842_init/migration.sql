-- CreateTable
CREATE TABLE "User" (
    "user_id" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "nickname" TEXT,
    "comment" TEXT,

    CONSTRAINT "User_pkey" PRIMARY KEY ("user_id")
);
