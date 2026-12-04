import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { LibroLista } from './libro-lista';
import { LibroService } from '../../services/libro.service';
import { Libro } from '../../models/libro.model';

describe('LibroLista', () => {
  let fixture: ComponentFixture<LibroLista>;
  let component: LibroLista;

  const libros: Libro[] = [
    { id: 1, titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez', anioPublicacion: 1967, genero: 'Realismo mágico' },
    { id: 2, titulo: '1984', autor: 'George Orwell', anioPublicacion: 1949, genero: 'Distopía' }
  ];

  const servicioMock = {
    listar: vi.fn(),
    eliminar: vi.fn()
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    servicioMock.listar.mockReturnValue(of(libros));

    await TestBed.configureTestingModule({
      imports: [LibroLista],
      providers: [
        provideRouter([]),                                  
        { provide: LibroService, useValue: servicioMock }   
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LibroLista);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('carga y muestra los libros al iniciar', () => {
    fixture.detectChanges(); 

    expect(servicioMock.listar).toHaveBeenCalledTimes(1);
    expect(component.libros()).toEqual(libros);
    const filas = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(filas.length).toBe(2);
  });

  it('muestra un mensaje cuando no hay libros', () => {
    servicioMock.listar.mockReturnValue(of([]));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No hay libros registrados');
  });

  it('muestra un error si no puede conectarse al servidor', () => {
    servicioMock.listar.mockReturnValue(throwError(() => new Error('sin conexión')));
    fixture.detectChanges();

    expect(component.error()).toBe('No se pudo conectar con el servidor');
    expect(fixture.nativeElement.querySelector('.error')?.textContent)
      .toContain('No se pudo conectar con el servidor');
  });

  it('elimina el libro y recarga la lista si el usuario confirma', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    servicioMock.eliminar.mockReturnValue(of(undefined));
    fixture.detectChanges();

    component.eliminar(1);

    expect(servicioMock.eliminar).toHaveBeenCalledWith(1);
    expect(servicioMock.listar).toHaveBeenCalledTimes(2); 
  });

  it('no elimina nada si el usuario cancela', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    fixture.detectChanges();

    component.eliminar(1);

    expect(servicioMock.eliminar).not.toHaveBeenCalled();
  });

  it('muestra un error si falla la eliminación', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    servicioMock.eliminar.mockReturnValue(throwError(() => new Error('falló')));
    fixture.detectChanges();

    component.eliminar(1);

    expect(component.error()).toBe('No se pudo eliminar el libro');
  });
});