from pathlib import Path

BACKEND = Path(__file__).resolve().parent.parent


def test_dev_and_prod_images_share_python_and_lockfile():
    dev = (BACKEND / "Dockerfile").read_text()
    prod = (BACKEND / "Dockerfile.prod").read_text()
    # same base image line → same Python in dev and prod
    assert dev.splitlines()[0] == prod.splitlines()[0]
    for dockerfile in (dev, prod):
        assert "uv sync --frozen" in dockerfile
        assert "requirements.txt" not in dockerfile
    # uv.lock is the only source of pins: a second file drifts
    assert not (BACKEND / "requirements.txt").exists()
