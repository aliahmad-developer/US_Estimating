"""Measure route CSS from a production build (default), or a running server (--base)."""
from argparse import ArgumentParser
from html.parser import HTMLParser
from urllib.parse import unquote, urljoin, urlsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
import json
from pathlib import Path
import sys

ROUTES = ['/', '/about', '/contact', '/request-quote', '/projects', '/services', '/services/construction-cost-estimating', '/services/quantity-takeoff', '/services/construction-scheduling', '/services/construction-planning', '/testimonials', '/trades', '/trades/general-requirements', '/trades/site-construction', '/trades/concrete-construction', '/trades/masonry', '/trades/metals', '/trades/thermal-and-moisture-protection', '/trades/wood-and-plastics', '/trades/doors-and-windows', '/trades/finishes', '/trades/specialties', '/trades/equipment', '/trades/furnishings', '/trades/special-construction', '/trades/conveying-systems', '/trades/mechanical', '/trades/electrical', '/trades/restoration', '/trades/steel', '/trades/facade', '/trades/demolition', '/work-samples', '/privacy']


class Stylesheets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        if tag != 'link':
            return
        data = dict(attrs)
        if 'stylesheet' in (data.get('rel') or '').lower().split():
            href = data.get('href')
            if href and urlsplit(href).path.lower().endswith('.css'):
                self.urls.append(href)


def build_html(build, route):
    app = build / 'server' / 'app'
    part = route.strip('/')
    candidates = [app / (part + '.html'), app / part / 'index.html'] if part else [app / 'index.html']
    for path in candidates:
        if path.is_file():
            return path.read_bytes()
    raise FileNotFoundError('Prerendered HTML not found: ' + ', '.join(str(p) for p in candidates))


def build_css(build, url):
    path = unquote(urlsplit(url).path)
    if not path.startswith('/_next/static/'):
        raise ValueError(f'Not a local Next.js static stylesheet: {url}')
    static = (build / 'static').resolve()
    file = (build / path.removeprefix('/_next/')).resolve()
    if not file.is_relative_to(static):
        raise ValueError(f'Stylesheet is outside the build static directory: {url}')
    return file.read_bytes()


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--base', help='Measure live HTTP responses instead of local build files, e.g. http://localhost:3100')
    parser.add_argument('--build-dir', type=Path, default=Path(__file__).resolve().parents[1] / '.next')
    parser.add_argument('--routes', nargs='+', default=ROUTES)
    parser.add_argument('--output', type=Path)
    args = parser.parse_args()
    build = args.build_dir.resolve()
    base = (args.base or 'http://local-build.invalid').rstrip('/') + '/'
    origin = urlsplit(base)
    if origin.scheme not in ('http', 'https') or not origin.hostname:
        parser.error('--base must be an HTTP(S) server URL')
    if not args.base and not (build / 'BUILD_ID').is_file():
        parser.error(f'No production BUILD_ID at {build}. Stop next dev and run npm run build first.')
    cache, rows, errors = {}, [], []

    def same_origin(url):
        dest = urlsplit(url)
        return (dest.scheme, dest.netloc) == (origin.scheme, origin.netloc)

    def fetch(url, expected):
        if not same_origin(url):
            raise ValueError(f'Unexpected cross-origin resource: {url}')
        with urlopen(Request(url, headers={'Accept-Encoding': 'identity'}), timeout=20) as res:
            if not same_origin(res.geturl()):
                raise ValueError(f'Unexpected redirect: {res.geturl()}')
            content_type = res.headers.get_content_type()
            if content_type != expected:
                raise ValueError(f'Expected {expected}, got {content_type}: {url}')
            if res.headers.get('Content-Encoding', 'identity').lower() != 'identity':
                raise ValueError(f'Unexpected compressed response: {url}')
            return res.read()

    for route in dict.fromkeys(args.routes):
        resource = route
        try:
            if not route.startswith('/') or route.startswith('//') or urlsplit(route).query or urlsplit(route).fragment or any(p in ('.','..') for p in route.split('/')):
                raise ValueError(f'Invalid route path: {route}')
            page_url = urljoin(base, route)
            resource = page_url if args.base else route
            html = Stylesheets()
            html.feed((fetch(page_url, 'text/html') if args.base else build_html(build, route)).decode('utf-8', errors='replace'))
            urls = list(dict.fromkeys(urljoin(page_url, href) for href in html.urls))
            if not urls:
                raise ValueError('No stylesheet links found. Confirm this is a production page.')
            # Build mode counts each physical chunk once even if query strings differ.
            keys = []
            for url in urls:
                resource = url
                if not same_origin(url):
                    raise ValueError(f'Unexpected cross-origin resource: {url}')
                key = url if args.base else unquote(urlsplit(url).path)
                if key not in cache:
                    cache[key] = len(fetch(url, 'text/css') if args.base else build_css(build, url))
                keys.append(key)
            keys = list(dict.fromkeys(keys))
            rows.append({'route': route, 'bytes': sum(cache[u] for u in keys), 'stylesheets': keys})
        except (OSError, ValueError, HTTPError, URLError) as exc:
            errors.append({'route': route, 'resource': resource, 'error': str(exc)})
            print(f'ERROR {route} -> {resource}: {exc}', file=sys.stderr)
    print(f"Mode: {'HTTP ' + base if args.base else 'production build ' + str(build)}")
    if errors:
        print(f'Incomplete measurement: {len(rows)} routes succeeded, {len(errors)} failed. No baseline written.', file=sys.stderr)
        return 1
    shared = set.intersection(*(set(r['stylesheets']) for r in rows))
    shared_bytes = sum(cache[u] for u in shared)
    print(f"{'Route':50} {'CSS KiB':>10} {'Chunks':>8} {'Nonshared KiB':>15}")
    for row in rows:
        print(f"{row['route']:50} {row['bytes']/1024:10.2f} {len(row['stylesheets']):8} {(row['bytes']-shared_bytes)/1024:15.2f}")
    print(f'\nRoutes: {len(rows)} | Common CSS: {shared_bytes/1024:.2f} KiB in {len(shared)} chunks')
    print(f'Unique referenced CSS: {sum(cache.values())/1024:.2f} KiB in {len(cache)} chunks')
    print('Uncompressed stylesheet bytes referenced in initial HTML, not transfer size or client-navigation requests.')
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps({'mode': 'http' if args.base else 'build', 'base': args.base, 'routes': rows, 'shared_bytes': shared_bytes, 'shared_stylesheets': sorted(shared), 'chunk_bytes': cache}, indent=2) + '\n', encoding='utf-8')
    return 0


if __name__ == '__main__':
    sys.exit(main())
