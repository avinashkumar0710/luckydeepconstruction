import os
import urllib.request
import ssl

BASE_URL = "https://www.luckydeepconstruction.com/"

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
}


def fetch_bytes(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25, context=ctx) as resp:
        return resp.read()


def save_asset(urls, dest_path, only_if_larger=False):
    if isinstance(urls, str):
        urls = [urls]
    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    existing_size = os.path.getsize(dest_path) if os.path.exists(dest_path) else 0

    for url in urls:
        try:
            data = fetch_bytes(url)
            if len(data) < 500:
                print(f"Skipped tiny response ({len(data)} B): {url}")
                continue
            if only_if_larger and existing_size >= len(data):
                print(f"Kept existing {dest_path} ({existing_size} B >= {len(data)} B)")
                return True
            with open(dest_path, "wb") as f:
                f.write(data)
            action = "Upgraded" if (only_if_larger and existing_size > 0) else "Saved"
            print(f"{action}: {dest_path} ({len(data):,} B) <- {url}")
            return True
        except Exception as exc:
            print(f"Failed {url} -> {dest_path}: {exc}")
    return False


def main():
    jobs = [
        # Branding & banners from official website
        (BASE_URL + "img/fav-icon.png", "img/fav-icon.png", False),
        (BASE_URL + "img/banner/single-page-banner3.jpg", "img/banner-handover-collage.jpg", False),
        (BASE_URL + "img/C.jpg", "img/contact-banner.jpg", False),

        # Deep Heritage 3D Brochure renders (1..8)
        *[(BASE_URL + f"img/Oproject/{i}.jpg", f"img/deep-heritage/brochure/{i}.jpg", False) for i in range(1, 9)],

        # Deep Heritage full-res floor plans from brochure.html (upgrade if larger than 400x305 thumbnails)
        (BASE_URL + "img/Oproject/2%20BHK_2D.jpg", "img/plans/2bhk-2d.jpg", True),
        (BASE_URL + "img/Oproject/2%20BHK_3D.jpg", "img/plans/2bhk-3d.jpg", True),
        (BASE_URL + "img/Oproject/3%20BHK_2D.jpg", "img/plans/3bhk-2d.jpg", True),
        (BASE_URL + "img/Oproject/3%20BHK_3D.jpg", "img/plans/3bhk-3d.jpg", True),

        # Deep Heritage Site photos (1..11) — download missing 7..11 and upgrade 1..6 if server has larger originals
        *[(BASE_URL + f"img/Site/{i}.jpg", f"img/deep-heritage/site/{i}.jpg", i <= 6) for i in range(1, 12)],

        # Deep Heritage Sample Interior photos (front + 1..9)
        (BASE_URL + "img/interior/front.jpg", "img/deep-heritage/interior/front.jpg", False),
        *[(BASE_URL + f"img/interior/{i}.jpg", f"img/deep-heritage/interior/{i}.jpg", i <= 6) for i in range(1, 10)],

        # Deep Heritage Handover Ceremony photos (1..7)
        *[(BASE_URL + f"img/handover/{i}.jpg", f"img/deep-heritage/handover/{i}.jpg", i <= 6) for i in range(1, 8)],

        # Successful Apartment Projects (upgrade if larger)
        (BASE_URL + "img/project/10.jpg", "img/projects/deep-apartment.jpg", True),
        (BASE_URL + "img/Oproject/risali.jpg", "img/projects/deep-valley.jpg", True),

        # Individual Houses (1..12) — upgrade if server originals are larger
        *[(BASE_URL + f"img/ind/{i}.jpeg", f"img/individual-houses/{i}.jpg", True) for i in range(1, 13)],

        # Original Google Maps Business Listing & Verified Customer Photos
        (
            [
                "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9RUUxajJbyk-s2s38i40WIqX8dFO2YMbUMnRBKKPavgUYV4CqyrgqIpVDropscUeYbjfp8FYo33jPYP7xV3Lle8YtnY5-gDjVN2uN9UHsl7L9ohlxVcR5XURlS2NYA-a4jR1wLA=s2048-v1",
                "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9RUUxajJbyk-s2s38i40WIqX8dFO2YMbUMnRBKKPavgUYV4CqyrgqIpVDropscUeYbjfp8FYo33jPYP7xV3Lle8YtnY5-gDjVN2uN9UHsl7L9ohlxVcR5XURlS2NYA-a4jR1wLA=s1024-v1",
            ],
            "img/google-maps/deep-heritage-real-exterior.jpg",
            False,
        ),
        (
            [
                "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9RIjJMoKjt0bByBQ4vBaI9IlQl3wioC-PBH3stt8YWw3Q44GeJSe9R2h9QysRq9-9MQg7JJ3vk9tRgfr0N_oha1_rMKpRl29p2iwFp8EecDsNmfOiTzMUmzSeVoO12-1gM_3klqaoSi666B=s1600-v1",
                "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9RIjJMoKjt0bByBQ4vBaI9IlQl3wioC-PBH3stt8YWw3Q44GeJSe9R2h9QysRq9-9MQg7JJ3vk9tRgfr0N_oha1_rMKpRl29p2iwFp8EecDsNmfOiTzMUmzSeVoO12-1gM_3klqaoSi666B=s1024-v1",
            ],
            "img/google-maps/apartments-portfolio-collage.jpg",
            False,
        ),
        (
            [
                "https://lh3.googleusercontent.com/grass-cs/AABkmLdcRrLt7-ATVvWvOUdx4sk5k_mspdK6DVY6pw_6f0bB3B9w03LyI6smce7FwZ6cwNnd58CExA7emaMulKmGz8YBcYxpVIMyZQlgrNPYizbpeue6-ZnQNNzItP7SAe2jpQ2vGUYIOE3QS7Fp=s2048-v1",
                "https://lh3.googleusercontent.com/grass-cs/AABkmLdcRrLt7-ATVvWvOUdx4sk5k_mspdK6DVY6pw_6f0bB3B9w03LyI6smce7FwZ6cwNnd58CExA7emaMulKmGz8YBcYxpVIMyZQlgrNPYizbpeue6-ZnQNNzItP7SAe2jpQ2vGUYIOE3QS7Fp=s1024-v1",
            ],
            "img/google-maps/individual-houses-collage.jpg",
            False,
        ),
        (
            [
                "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9SX4w4DdQLdlnZ_4JmzaGsydsLb6USR8FAffInOuONgOORCEne165teQQV4erCUBgEvIZEdDwpSPyDfG-e5HSZ9DTp47YY9XUfv7lXkZWpXAc6R5QIYMXPXvM-7XV6Hm2MQiMuM=s1024-v1",
            ],
            "img/google-maps/sukoon-completed-house.jpg",
            False,
        ),
        (
            [
                "https://streetviewpixels-pa.clients6.google.com/v1/thumbnail?cb_client=maps_sv.tactile&w=1200&h=800&pitch=0&panoid=ipBU7L-Qj_8s66z2zTKHAA&yaw=152.55008",
                "https://streetviewpixels-pa.clients6.google.com/v1/thumbnail?cb_client=maps_sv.tactile&w=900&h=600&pitch=0&panoid=ipBU7L-Qj_8s66z2zTKHAA&yaw=152.55008",
            ],
            "img/google-maps/risali-office-streetview.jpg",
            False,
        ),
        (
            [
                "https://lh3.googleusercontent.com/grass-cs/AABkmLeM8LtPIRznGH-h95qAvKvMRnW57O9dzbDwQBCltNZc5_nPpCqERmuBrpJTTDuzbW8w3G1JeoXj6G2w3jheQZxez35njspR0we00PJVaZ1wGzMblNqJAaYePqzc-YmP8JGBelXMINgpe-Y9=s800-v1",
                "https://lh3.googleusercontent.com/grass-cs/AABkmLeM8LtPIRznGH-h95qAvKvMRnW57O9dzbDwQBCltNZc5_nPpCqERmuBrpJTTDuzbW8w3G1JeoXj6G2w3jheQZxez35njspR0we00PJVaZ1wGzMblNqJAaYePqzc-YmP8JGBelXMINgpe-Y9=w408-h408-k-no",
            ],
            "img/google-maps/ldc-google-profile.jpg",
            False,
        ),
    ]

    ok = 0
    for urls, dest, only_larger in jobs:
        if save_asset(urls, dest, only_if_larger=only_larger):
            ok += 1
    print(f"\nCompleted: {ok}/{len(jobs)} image targets processed.")


if __name__ == "__main__":
    main()
