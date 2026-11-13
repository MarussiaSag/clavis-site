-- Keep only Telegram social links; drop unused footnote column from SiteSettings
DELETE FROM "SocialLink" WHERE lower("label") != 'telegram';

PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_SiteSettings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "city" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "mapUrl" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "phoneHref" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "hoursWeekdays" TEXT NOT NULL,
    "hoursWeekend" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_SiteSettings" ("id", "city", "address", "mapUrl", "phone", "phoneHref", "email", "tagline", "hoursWeekdays", "hoursWeekend", "updatedAt")
SELECT "id", "city", "address", "mapUrl", "phone", "phoneHref", "email", "tagline", "hoursWeekdays", "hoursWeekend", "updatedAt"
FROM "SiteSettings";
DROP TABLE "SiteSettings";
ALTER TABLE "new_SiteSettings" RENAME TO "SiteSettings";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
