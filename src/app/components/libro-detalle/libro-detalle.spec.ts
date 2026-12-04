import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { LibroDetalle } from './libro-detalle';
import { LibroService } from '../../services/libro.service';
import { Libro } from '../../models/libro.model';

describe('LibroDetalle', () => {
  const libro: Libro = { id: 1, titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez', anioPublicacion: 1967, genero: 'Realismo mágico' };
  const servicioMock = { obtener: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'libros/:id', component: LibroDetalle }]),
        { provide: LibroService, useValue: servicioMock }
      ]
    });
  });

  it('carga el libro según el id de la URL', async () => {
    servicioMock.obtener.mockReturnValue(of(libro));

    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/libros/1', LibroDetalle);

    expect(servicioMock.obtener).toHaveBeenCalledWith(1);
    expect(component.libro()).toEqual(libro);

    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Cien años de soledad');
  });

  it('muestra un error si el libro no existe', async () => {
    servicioMock.obtener.mockReturnValue(throwError(() => new Error('404')));

    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/libros/999', LibroDetalle);

    expect(servicioMock.obtener).toHaveBeenCalledWith(999);
    expect(component.error()).toBe('No se encontró el libro');
    expect(component.libro()).toBeNull();

    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('No se encontró el libro');
  });
  
});