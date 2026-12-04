import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { LibroService } from './libro.service';
import { Libro } from '../models/libro.model';
import { environment } from '../../environments/environment';

describe('LibroService', () => {
  let service: LibroService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.apiUrl;

  const libro: Libro = {
    id: 1,
    titulo: 'Cien años de soledad',
    autor: 'Gabriel García Márquez',
    anioPublicacion: 1967,
    genero: 'Realismo mágico'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(LibroService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('se crea correctamente', () => {
    expect(service).toBeTruthy();
  });

  it('listar() hace GET a la URL base y devuelve la lista', () => {
    let resultado: Libro[] | undefined;
    service.listar().subscribe(data => (resultado = data));

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush([libro]);

    expect(resultado).toEqual([libro]);
  });

  it('obtener(id) hace GET a la URL con el id', () => {
    let resultado: Libro | undefined;
    service.obtener(1).subscribe(data => (resultado = data));

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(libro);

    expect(resultado).toEqual(libro);
  });

  it('crear(libro) hace POST con el libro en el body', () => {
    const nuevo: Libro = { ...libro, id: undefined };
    let resultado: Libro | undefined;
    service.crear(nuevo).subscribe(data => (resultado = data));

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(nuevo);
    req.flush(libro);

    expect(resultado).toEqual(libro);
  });

  it('actualizar(id, libro) hace PUT a la URL con el id', () => {
    const cambiado: Libro = { ...libro, titulo: 'Título nuevo' };
    let resultado: Libro | undefined;
    service.actualizar(1, cambiado).subscribe(data => (resultado = data));

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(cambiado);
    req.flush(cambiado);

    expect(resultado).toEqual(cambiado);
  });

  it('eliminar(id) hace DELETE a la URL con el id', () => {
    let completado = false;
    service.eliminar(1).subscribe(() => (completado = true));

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(completado).toBe(true);
  });
});