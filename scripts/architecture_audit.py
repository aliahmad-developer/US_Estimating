"""Audit route inventory, feature boundaries, and literal public asset paths."""

from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
app = root / "src" / "app"
src = root / "src"

expected_pages = {
    "page.tsx",
    "about/page.tsx",
    "contact/page.tsx",
    "privacy/page.tsx",
    "projects/page.tsx",
    "request-quote/page.tsx",
    "services/page.tsx",
    "services/[slug]/page.tsx",
    "testimonials/page.tsx",
    "trades/page.tsx",
    "trades/[slug]/page.tsx",
    "work-samples/page.tsx",
}
actual_pages = {page.relative_to(app).as_posix() for page in app.rglob("page.tsx")}
assert actual_pages == expected_pages, (
    f"Route inventory changed. Expected {sorted(expected_pages)}, "
    f"found {sorted(actual_pages)}"
)
assert (app / "api" / "inquiries" / "route.ts").is_file(), (
    "The mounted inquiry forms require src/app/api/inquiries/route.ts"
)

required_directories = [
    src / "components" / "layout",
    src / "components" / "effects",
    src / "components" / "ui",
    src / "features",
    src / "styles" / "base",
]
missing_directories = [str(path.relative_to(root)) for path in required_directories if not path.is_dir()]
assert not missing_directories, f"Missing architecture directories: {missing_directories}"

flat_components = list((src / "components").glob("*.tsx"))
assert not flat_components, f"Shared components must be categorized: {flat_components}"

# Match each literal path independently, including paths inside srcSet strings.
asset_pattern = re.compile(r'(/(?:brand-logos|images|visuals)/[^\s,"\')]+)')
missing_assets: list[str] = []
for source in src.rglob("*.ts*"):
    text = source.read_text(encoding="utf-8")
    for asset_path in asset_pattern.findall(text):
        if "${" in asset_path:
            continue
        target = root / "public" / asset_path.removeprefix("/")
        exists = target.is_dir() if asset_path.endswith("/") else target.is_file()
        if not exists:
            missing_assets.append(f"{source.relative_to(root)} -> {asset_path}")

assert not missing_assets, f"Missing literal public assets: {missing_assets}"
assert (src / "features" / "work-samples" / "samples-content.tsx").is_file()
assert (root / "public" / "legacy" / "work-samples.js").is_file()

print(f"Mounted page files: {len(actual_pages)}")
print(f"Feature modules: {len(list((src / 'features').iterdir()))}")
print("Uncategorized shared components: 0")
print(f"Missing literal public assets: {len(missing_assets)}")
