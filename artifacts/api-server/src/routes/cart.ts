import { Router, type IRouter } from "express";

const router: IRouter = Router();

type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

type Cart = {
  sessionId: string;
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
};

const carts = new Map<string, CartItem[]>();

function buildCart(sessionId: string): Cart {
  const items = carts.get(sessionId) ?? [];
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return { sessionId, items, totalItems, totalPrice };
}

router.get("/cart", (req, res) => {
  const sessionId = req.query["sessionId"] as string;
  if (!sessionId) {
    res.status(400).json({ error: "sessionId required" });
    return;
  }
  res.json(buildCart(sessionId));
});

router.post("/cart/add", (req, res) => {
  const { sessionId, productId, name, price, quantity, image } = req.body as {
    sessionId: string;
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
  };

  if (!sessionId || !productId) {
    res.status(400).json({ error: "sessionId and productId required" });
    return;
  }

  const items = carts.get(sessionId) ?? [];
  const existing = items.find(i => i.productId === productId);

  if (existing) {
    existing.quantity += quantity ?? 1;
  } else {
    items.push({ productId, name, price, quantity: quantity ?? 1, image });
  }

  carts.set(sessionId, items);
  res.json(buildCart(sessionId));
});

router.put("/cart/update", (req, res) => {
  const { sessionId, productId, quantity } = req.body as {
    sessionId: string;
    productId: string;
    quantity: number;
  };

  if (!sessionId || !productId) {
    res.status(400).json({ error: "sessionId and productId required" });
    return;
  }

  let items = carts.get(sessionId) ?? [];

  if (quantity <= 0) {
    items = items.filter(i => i.productId !== productId);
  } else {
    const item = items.find(i => i.productId === productId);
    if (item) item.quantity = quantity;
  }

  carts.set(sessionId, items);
  res.json(buildCart(sessionId));
});

router.delete("/cart/remove", (req, res) => {
  const sessionId = req.query["sessionId"] as string;
  const productId = req.query["productId"] as string;

  if (!sessionId || !productId) {
    res.status(400).json({ error: "sessionId and productId required" });
    return;
  }

  const items = (carts.get(sessionId) ?? []).filter(i => i.productId !== productId);
  carts.set(sessionId, items);
  res.json(buildCart(sessionId));
});

router.delete("/cart/clear", (req, res) => {
  const sessionId = req.query["sessionId"] as string;
  if (!sessionId) {
    res.status(400).json({ error: "sessionId required" });
    return;
  }
  carts.set(sessionId, []);
  res.json(buildCart(sessionId));
});

export default router;
