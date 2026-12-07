import json
import urllib.error
import urllib.request



URL = "https://chesshelper.ai/api/analyze"



BODY = {

    "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",

    "depth": 12,

    "gameId": "00000000-0000-4000-8000-000000000001",

    "maxTimeMs": 2000,

}


def main() -> None:

    data = json.dumps(BODY).encode("utf-8")

    request = urllib.request.Request(
        URL,
        data=data,
        headers={"Content-Type": "application/json", "Accept": "application/json"},
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            raw = response.read().decode("utf-8", errors="replace")

            print(f"status {response.status}")
            print(raw)

    except urllib.error.HTTPError as error:
        raw = error.read().decode("utf-8", errors="replace")

        print(f"status {error.code}")
        print(raw)


if __name__ == "__main__":
    main()