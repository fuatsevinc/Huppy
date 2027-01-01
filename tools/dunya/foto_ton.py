# Uydu fotoğrafının ton eğrisi: yansıma değerinden ekrana.
import numpy as np
def tone(v): v = np.clip(v / 2700, 0, None); v = v / (1 + .18 * v) * 1.12; v = np.clip(v, 0, 1) ** .60; g = v.mean(0, keepdims=True); return np.clip(g + (v - g) * 1.22, 0, 1) * 255
