"""Remove only audited, unchanged legacy CSS files. Dry-run by default."""
from pathlib import Path
import argparse
import hashlib
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
EXPECTED = {'src/styles/routes/about.css': '7f173d3a4006d652b8a674f93ad19d9080c3e8cf75e41428843909385bd50de9', 'src/styles/routes/contact.css': '179fc7e4f66889e30df927bd7c547c067aa0b05c30cbae37ea3a16394546c6a3', 'src/styles/routes/home.css': '7393a613aa320b26ce1daf14dad27a7e6367263a40e621f6bd53214bf6023ccf', 'src/styles/routes/projects.css': '3a06d577c5ee345ed40dd84e881522d86ffd10491c5398bbe715d63dbd428e47', 'src/styles/routes/quote.css': '9e75cd6e89d1827e052b4c1ca08554ead64ef349ca47bdebe602f0133a6fbb0c', 'src/styles/routes/samples.css': 'f610ab6be872ea6dbe98341c9219a3a226bc4cd36c252be75fd817f536fb0358', 'src/styles/routes/service-construction-cost-estimating.css': '5b347de499f22aca0034216dd9b9904483afb9c227976664b0af0622e63ca703', 'src/styles/routes/service-construction-planning.css': 'ab51cb468c5c66a440d055f73fc50327a6a14bf3d178e0848a82bab6b6c1f4a3', 'src/styles/routes/service-construction-scheduling.css': '2652d224ae30738f8b3c3f924c2255554d85f9c447710d74349316a392852665', 'src/styles/routes/service-quantity-takeoff.css': '32e84f4cb15076bbb84db46fcde098c60a2899dbe566ef8e8c545bfc16b07563', 'src/styles/routes/services.css': '1e426d9f8b4a4acc993eb09076d8ce24ac58d4bec8a574c00385cba5de1767af', 'src/styles/routes/testimonials.css': '500a429ac73ccaac2837175b9f39d75098cf24914e791614a26103ed01531a86', 'src/styles/routes/trade-detail.css': '8f2d11a03be7e2f2a08f8e998b0d7633b98a61c665d0bc1d3c146c2ab178ee34', 'src/styles/routes/trades.css': '7e1f6467db67d2408ca4d8725ed6180b01d28231cbba9288fda15d155cf08f26'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="Delete the listed legacy CSS files")
    args = parser.parse_args()
    legacy = ROOT / "src" / "styles" / "routes"
    if not (ROOT / "package.json").is_file() or not (ROOT / "src/app/layout.tsx").is_file():
        sys.exit("Run inside the US Estimating project.")
    if legacy.is_symlink():
        sys.exit("Refusing a symlinked legacy directory.")
    paths = []
    for rel, expected in EXPECTED.items():
        p = ROOT / rel
        if not p.exists():
            print(f"Already absent: {rel}")
            continue
        if p.is_symlink() or not p.is_file() or not p.resolve().is_relative_to(ROOT):
            sys.exit(f"Unexpected path: {rel}")
        if hashlib.sha256(p.read_bytes()).hexdigest() != expected:
            sys.exit(f"File differs from audited snapshot; no files removed: {rel}")
        paths.append(p)
    # Abort if an explicit reference to the old directory or a relative routes CSS import was introduced.
    for folder in (ROOT / "src", ROOT / "public"):
        for p in folder.rglob("*"):
            if not p.is_file() or p.is_relative_to(legacy) or p.suffix.lower() not in {".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".css", ".html", ".json"}:
                continue
            text = p.read_text(encoding="utf-8", errors="replace")
            if re.search(r"styles[/\\]routes[/\\]|(?:\.\./|\./)routes/[^\s\"']+\.css", text):
                sys.exit(f"Potential legacy reference; no files removed: {p.relative_to(ROOT)}")
    for p in ROOT.iterdir():
        if p.is_file() and ("config" in p.name or p.name == "package.json"):
            if re.search(r"styles[/\\]routes|(?:\.\./|\./)routes/", p.read_text(encoding="utf-8", errors="replace")):
                sys.exit(f"Potential legacy config reference; no files removed: {p.name}")
    print(f"{len(paths)} audited files; {sum(p.stat().st_size for p in paths):,} bytes.")
    for p in paths:
        print(("Deleting: " if args.apply else "Would delete: ") + p.relative_to(ROOT).as_posix())
        if args.apply:
            p.unlink()
    if args.apply and legacy.exists() and not any(legacy.iterdir()):
        legacy.rmdir()
    if not args.apply:
        print("Dry run only. Re-run with --apply after committing/backing up the current project.")

if __name__ == "__main__":
    main()
