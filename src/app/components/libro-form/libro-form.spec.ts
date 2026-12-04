import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { LibroForm } from './libro-form';
import { LibroService } from '../../services/libro.service';
import { Libro } from '../../models/libro.model';

describe('LibroForm', () => {
  const libro: Libro = { id: 1, titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez', anioPublicacion: 1967, genero: 'Realismo mágico' };
  const datosFormulario = { titulo: '1984', autor: 'George Orwell', anioPublicacion: 1949, genero: 'Distopía' };

  const servicioMock = {
    obtener: vi.fn(),
    crear: vi.fn(),
    actualizar: vi.fn()
  };

  let navigateSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'libros/nuevo', component: LibroForm },
          { path: 'libros/editar/:id', component: LibroForm }
        ]),
        { provide: LibroService, useValue: servicioMock }
      ]
    });
    // Espiamos la navegación para comprobar que vuelve a /libros sin navegar de verdad
    navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('en modo "nuevo" no carga ningún libro', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/libros/nuevo', LibroForm);

    expect(component.id).toBeNull();
    expect(servicioMock.obtener).not.toHaveBeenCalled();
    expect(harness.routeNativeElement?.textContent).toContain('Nuevo libro');
  });

  it('no guarda si el formulario es inválido', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/libros/nuevo', LibroForm);

    component.guardar(); // formulario vacío

    expect(servicioMock.crear).not.toHaveBeenCalled();
    expect(component.form.controls.titulo.touched).toBe(true);
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('El título es obligatorio');
  });

  it('crea un libro nuevo y vuelve a la lista', async () => {
    servicioMock.crear.mockReturnValue(of({ ...datosFormulario, id: 2 }));
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/libros/nuevo', LibroForm);

    component.form.setValue(datosFormulario);
    component.guardar();

    expect(servicioMock.crear).toHaveBeenCalledWith(datosFormulario);
    expect(servicioMock.actualizar).not.toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/libros']);
  });

 
});