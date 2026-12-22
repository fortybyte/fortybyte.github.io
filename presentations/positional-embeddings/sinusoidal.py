"""AIO | Sinusoidal positional encoding. Run with Python and PyTorch, no downloads.

Run python sinusoidal.py for the examples, including digit-conditioned diffusion.
The optional --compare-bases flag checks how changing the base affects frequencies.
"""

import torch
from torch import nn


def pe(p, d):
    """Map coordinates of any shape to that shape plus d interleaved channels."""
    assert d > 0 and d % 2 == 0
    i = torch.arange(d // 2, device=p.device)
    w = 10000.0 ** (-2 * i / d)
    a = p.float()[..., None] * w
    return torch.stack((a.sin(), a.cos()), -1).flatten(-2)


def with_positions(x):
    """Batch-first token embeddings. One table is shared by all examples."""
    B, L, D = x.shape
    p = torch.arange(L, device=x.device)
    h = x + pe(p, D).to(x.dtype)
    return h


def compare_bases():
    """Change only the frequency base on the two 24-position grids."""
    p, d = torch.arange(24), 16
    i = torch.arange(d // 2)
    tables = []
    for base in (10000.0, 100.0):
        w = base ** (-2 * i / d)
        a = p.float()[..., None] * w
        table = torch.stack((a.sin(), a.cos()), -1).flatten(-2)
        tables.append(table)
        print(f"Base {base:,.0f}, slowest pair at position 23: "
              f"({table[-1, -2]:.6f}, {table[-1, -1]:.6f})")
    original, variant = tables
    torch.testing.assert_close(original, pe(p, d))
    torch.testing.assert_close(original[:, :2], variant[:, :2])
    torch.testing.assert_close(original.norm(dim=-1), variant.norm(dim=-1))
    assert not torch.allclose(original[:, -2:], variant[:, -2:])
    return original, variant


def camp_condition(t, digit, time_mlp, label_emb):
    """The camp model groups cosines first and adds a learned digit embedding."""
    assert t.ndim == 1 and t.shape == digit.shape
    z = pe(t, 128)
    z = torch.cat((z[:, 1::2], z[:, 0::2]), -1)
    e = time_mlp(z) + label_emb(digit)
    return e


def time_features(t, d=32):
    """Week 9 flow matching uses all sines followed by all cosines."""
    z = pe(1000 * t, d)
    return torch.cat((z[..., 0::2], z[..., 1::2]), -1)


class TimeCondition(nn.Module):
    """A minimal version of the Week 9 time MLP and one block's projection."""

    def __init__(self, channels):
        super().__init__()
        self.mlp = nn.Sequential(nn.Linear(32, 128), nn.SiLU(), nn.Linear(128, 128))
        self.proj = nn.Linear(128, channels)

    def forward(self, h, t):
        assert t.shape == (h.size(0),)
        z = self.mlp(time_features(t))
        bias = self.proj(z)
        return h + bias[:, :, None, None]


def demo():
    torch.manual_seed(0)
    p = torch.tensor([0, 3, 6])
    table = pe(p, 8)
    print("Token positions 0, 3, 6\n", table)
    torch.testing.assert_close(table[0], torch.tensor([0., 1.] * 4))
    torch.testing.assert_close(table.norm(dim=-1), torch.full((3,), 2.))
    dots = table @ table.T
    torch.testing.assert_close(dots[0, 1], dots[1, 2])
    print("Dot products for gaps 3, 6", dots[0, 1].item(), dots[0, 2].item())
    assert dots[0, 1] < dots[0, 2]

    x = torch.zeros(2, 3, 8)
    h = with_positions(x)
    assert h.shape == x.shape
    torch.testing.assert_close(h[0], h[1])
    assert not torch.equal(h[0, 0], h[0, 1])
    print("arange(L) gives positions [0, 1, 2] for both examples", h.shape)

    # Keep the requested digit fixed while changing the diffusion step.
    t = torch.tensor([199, 20])
    digit = torch.tensor([5, 5])
    label_emb = nn.Embedding(10, 128)
    time_mlp = nn.Sequential(nn.Linear(128, 128), nn.SiLU(), nn.Linear(128, 128))
    e = camp_condition(t, digit, time_mlp, label_emb)
    assert e.shape == (2, 128)
    assert not torch.allclose(e[0], e[1])
    print("Camp diffusion for digit 5 at steps 199 and 20", e.shape)
    same_step = t[:1].expand(2)
    subjects = torch.tensor([5, 7])
    different_digits = camp_condition(same_step, subjects, time_mlp, label_emb)
    torch.testing.assert_close(different_digits[1] - different_digits[0],
                               label_emb(subjects)[1] - label_emb(subjects)[0])

    t = torch.tensor([0.25, 0.75])
    torch.testing.assert_close(time_features(t)[:, 12], t.sin())
    layer = TimeCondition(64)
    features = torch.zeros(2, 64, 14, 14)
    out = layer(features, t)
    assert out.shape == features.shape
    torch.testing.assert_close(out[:, :, 0, 0], out[:, :, -1, -1])
    assert not torch.allclose(out[0], out[1])
    print("Week 9 time features", time_features(t).shape, "conditioned activations", out.shape)

    # One channel of the three-token headline, before any token mixing.
    content = torch.tensor([[-0.5, 0., 0.5], [0.5, 0., -0.5]])
    first_channel = pe(torch.arange(3), 8)[:, 0]
    combined = content + first_channel
    pooled = combined.mean(dim=1)
    mixed = combined.relu().mean(dim=1)
    print("Mean", pooled, "ReLU then mean", mixed)
    torch.testing.assert_close(pooled[0], pooled[1])
    torch.testing.assert_close(mixed[0] - mixed[1], torch.tensor(1 / 6))
    print("All checks passed.")


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--compare-bases", action="store_true",
                        help="compare the grids at bases 10,000 and 100")
    if parser.parse_args().compare_bases:
        compare_bases()
    else:
        demo()
