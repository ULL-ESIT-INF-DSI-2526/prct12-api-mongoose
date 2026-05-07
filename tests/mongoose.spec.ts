import { describe, it, expect, vi } from 'vitest';

// Mockeamos el módulo mongoose ANTES de que se importe
vi.mock('mongoose', () => {
  return {
    connect: vi.fn().mockRejectedValue(new Error('Fallo de conexión simulado'))
  };
});

describe('Conexión a la base de datos (mongoose.ts)', () => {
  it('Debe entrar por el catch y mostrar el error si connect() falla', async () => {
    // Espiamos el console.log
    const consoleSpy = vi.spyOn(console, 'log');

    // Al importar dinámicamente el fichero, este usará el 'connect' falso 
    // que lanza un error inmediatamente.
    await import('../src/db/mongoose.js');

    // Comprobamos que el error saltó al catch y se imprimió por pantalla
    expect(consoleSpy).toHaveBeenCalledWith(
      'No es posible conectarse al servidor de MongoDB', 
      expect.any(Error)
    );
    
    // Limpiamos el mock para que no afecte a otros ficheros
    vi.restoreAllMocks();
  });
});