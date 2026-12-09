const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\//, route => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
});

test('la portada y el catálogo funcionan sin desbordamiento', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aura Nativa Orfebrería');
  await page.screenshot({ path: test.info().outputPath('portada.png') });
  await expect(page.locator('#hero-preview-img')).toHaveJSProperty('complete', true);
  expect(await page.locator('#hero-preview-img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => window.innerWidth),
  );

  const gallery = page.getByRole('group', { name: 'Joyas destacadas' });
  const pendant = gallery.getByRole('button', { name: /Colgante de piedra azul/ });
  await pendant.click();
  await expect(pendant).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#hero-preview-img')).toHaveAttribute('src', 'assets/img/joya-destacada-corazon.webp');

  await page.getByRole('button', { name: 'Anillos', exact: true }).click();
  const product = page.locator('.product-card').filter({ hasText: 'Anillo Azul Nativo' });
  await expect(product).toBeVisible();
  await expect(page.locator('.product-card').filter({ hasText: 'Colgante Copihue' })).toHaveCount(0);
  await page.locator('#catalog-search').fill('Azul Nativo');
  await expect(page.locator('.product-card')).toHaveCount(1);
  await product.getByRole('button', { name: 'Detalles' }).click();
  await expect(page.locator('#modal-title')).toHaveText('Anillo Azul Nativo');
  await page.keyboard.press('Escape');
  await expect(page.locator('#product-modal')).toBeHidden();
});

test('el desplazamiento respeta el movimiento reducido', async ({ page }) => {
  const storyImage = page.locator('.story-img-detail');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await storyImage.scrollIntoViewIfNeeded();
  await expect(storyImage).toHaveCSS('animation-name', 'none');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(storyImage).toHaveCSS('animation-name', 'workshop-reveal');
});

test('el menú móvil se cierra al navegar', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'El menú plegable se usa en pantallas pequeñas.');
  const toggle = page.locator('#mobile-toggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#nav-menu').getByRole('link', { name: 'Nuestra historia' }).click();
  await expect(page).toHaveURL(/#historia$/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
