import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { ResultadoServicioI, ResultadoGestorI, 
ResultadoMenuI, ResultadoPermisosI } from 'src/app/Modelos/login.interface';
import { GestorI, EstadoI, FiltroGestion, CalificacionI } from 'src/app/Modelos/response.interface';
import { ApiService } from 'src/app/service/api.service';

@Component({
  selector: 'app-gestionesrealizadas',
  templateUrl: './gestionesrealizadas.component.html',
  styleUrl: './gestionesrealizadas.component.css'
})

export class GestionesrealizadasComponent implements OnInit {
  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public Fechas: Fechas,
    private cookeService: CookieService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.GetFiltrarElemento(this.BuscarForms.value);
    this.ServiciosGestor();
  }

  ServiciosGestor() {
    for (let datos of this.Servicio) {
      let servicio: any = {
        serv_id: Number(datos.serv_id),
        serv_descripcion: datos.serv_descripcion,
        serv_nombre: datos.serv_nombre,
        tippserv_nombre: datos.tippserv_nombre,
      };
      this.ServicioGestor.push(servicio);
      this.TodasServicios.push(servicio.serv_id);
    }
  }

  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Menu: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'gestionesrealizadas';
  }) as ResultadoMenuI;
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

  ServicioGestor: any[] = [];
  TodasServicios: number[] = [];
  Servicio: ResultadoServicioI[] = this.permisos.servicio;

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  BuscarForms = new FormGroup({
    identificacion: new FormControl('', Validators.required),
    nombres_persona: new FormControl('', Validators.required),
    servicio: new FormControl('0', Validators.required),
    gestor: new FormControl('0', Validators.required),
    estado: new FormControl('0', Validators.required),
    fecha_inicial: new FormControl('',
      Validators.required
    ),
    fecha_final: new FormControl('',
      Validators.required
    ),
    ultima_gestion: new FormControl(false, Validators.required),
  });

  ResetBuscarForms() {
    this.BuscarForms.reset({
      identificacion: '',
      nombres_persona: '',
      servicio: '0',
      gestor: '0',
      estado: '0',
      fecha_inicial: '',
      fecha_final: '',
      ultima_gestion: false
    });
  }

  ListaGestores: GestorI[] = [];

  ListarGestores() {
    this.ListaGestores = [];
    this.api
    .GetGestoresFracionadoFiltro('g', 20)
    .pipe(
      map((tracks) => {
        this.ListaGestores = tracks['data'];
      }),
      catchError((error) => {
        this.loading = false;
        this.alerta.ErrorAlRecuperarElementos();
        throw new Error(error);
      })
    )
    .subscribe();
  }

  ListaEstado: EstadoI[] = [];
  ListarEstado() {
    this.ListaEstado = [];
    this.api
    .GetEstadoFracionado(0, 0)
    .pipe(
      map((tracks) => {
        this.ListaEstado = tracks['data'];
      }),
      catchError((error) => {
        this.loading = false;
        this.alerta.ErrorAlRecuperarElementos();
        throw new Error(error);
      })
    )
    .subscribe();
  }

  ListaCalificacion: CalificacionI[] = [];
  ListarCalificacion() {
    this.ListaCalificacion = [];
    this.api
    .GetCalificacionFracionado(0, 0)
    .pipe(
      map((tracks) => {
        this.ListaCalificacion = tracks['data'];
      }),
      catchError((error) => {
        this.loading = false;
        this.alerta.ErrorAlRecuperarElementos();
        throw new Error(error);
      })
    )
    .subscribe();
  }

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaGestion: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {

    if (num === 1) {
      this.ListaGestion = [];
      this.FraccionDatos = 0;
    }

    this.ListaGestion = [];
    this.loading = true;

    this.api
    .GetGestionFracionado(this.FraccionDatos, this.RangoDatos)
    .pipe(
      map((tracks) => {
        this.ListaGestion = tracks['data'];
        this.DatosTemporalesBusqueda = tracks['data'];
        if (this.ListaGestion.length === 0) {
          this.loading = false;
          this.alerta.NoExistenDatos();
        } else {
          this.loading = false;
          this.ContadorDatosGeneral = this.ListaGestion.length;
          this.FraccionarValores(this.ListaGestion, this.ConstanteFraccion);
        }
      }),
      catchError((error) => {
        this.loading = false;
        this.alerta.ErrorAlRecuperarElementos();
        throw new Error(error);
      })
    )
    .subscribe();
  }

  GetFiltrarElemento(datos: any) {
    let filtro: FiltroGestion = {
      tipo: 1,
      identificacion: (datos.identificacion.trim() == ''
        ? '0'
        : datos.identificacion.trim())!,
      nombres_persona: (datos.nombres_persona.trim() == ''
        ? '0'
        : datos.nombres_persona.trim())!,
      servicio:
        datos.servicio == '0' ? this.TodasServicios : [Number(datos.servicio)],
      gestor: datos.gestor,
      estado: (datos.nombres_persona == '0'
        ? 0
        : Number(datos.estado))!,
      fecha_inicial: datos.fecha_inicial == ''?this.Fechas.fechaMinDate():datos.fecha_inicial,
      fecha_final: datos.fecha_final == ''?this.Fechas.fechaMinDate():datos.fecha_final,
      ultima_gestion: datos.ultima_gestion == true ? '1' : '0',
    };

    datos.ultima_gestion = datos.ultima_gestion == true ? '1' : '0';
    this.ListaGestion = [];
    this.loading = true;
    this.api
    .GetGestionFracionadoFiltro(filtro)
    .pipe(
      map((tracks) => {
        console.log(tracks['data']);
        this.ListaGestion = tracks['data'];
        this.DatosTemporalesBusqueda = tracks['data'];
        if (this.ListaGestion.length === 0) {
          this.loading = false;
          this.alerta.NoExistenDatos();
        } else {
          this.loading = false;
          this.ContadorDatosGeneral = this.ListaGestion.length;
          this.FraccionarValores(this.ListaGestion, this.ConstanteFraccion);
        }
      }),
      catchError((error) => {
        this.loading = false;
        this.alerta.ErrorAlRecuperarElementos();
        throw new Error(error);
      })
    )
    .subscribe();
  }

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  AgregarGestion() {
    this.router.navigate(['/gestionar/gestiones']);
  }

  Gestionar(datos: any) {
    this.router.navigate([
      '/gestiones',
      datos.Gestion.Persona.per_identificacion,
      datos.Gestion.serv_id,
      datos.Gestion.gest_id,
    ]);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    this.loading = false;
  }

  // ****************************************** PAGINACION *****************************************************************
  DatosCargaMasiva!: any[];
  DatosTemporales: any[] = [];
  ContadorDatos: number = 0;
  RangoPaginacion: number = 0;
  InicioPaginacion: number = 0;
  FinalPaginacion: number = 0;

  FraccionarValores(datos?: any, rango?: number) {
    if (rango != null && datos != null) {
      this.EncerarVariablesPaginacion();
      this.ContadorDatos = datos.length;
      this.DatosTemporales = datos;
      this.RangoPaginacion = rango;
      this.FinalPaginacion = rango;
      this.DatosCargaMasiva = datos.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    } else {
      this.DatosCargaMasiva = this.DatosTemporales.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    }
  }

  BtnNextUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos + this.RangoDatos;
      this.ListarElementos(2);
    }
    this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
    this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
    this.FraccionarValores();
  }

  BtnPreviousUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
      this.ListarElementos(2);
    }

    if (this.InicioPaginacion >= this.RangoPaginacion) {
      this.InicioPaginacion = this.InicioPaginacion - this.RangoPaginacion;
      this.FinalPaginacion = this.FinalPaginacion - this.RangoPaginacion;
      this.FraccionarValores();
    }
  }

  EncerarVariablesPaginacion() {
    this.ContadorDatos = 0;
    this.RangoPaginacion = 0;
    this.InicioPaginacion = 0;
    this.FinalPaginacion = 0;
    this.DatosTemporales = [];
  }

  /*********************  FILTRO MODO GENERAL *********************** */
  DatosTemporalesBusqueda: any[] = [];
  FirltroPor: string = '';
  TextoFiltro = new FormControl({ value: '', disabled: true }, [
    Validators.required,
  ]);
  
  FiltrarPor(filtro: string) {
    this.FirltroPor = filtro;
    this.TextoFiltro.patchValue('');
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
    const ThNombreComercial = document.getElementById(
      'ThNombreComercial'
    ) as HTMLInputElement;

    ThNombre.style.color = '';
    ThIdentificacion.style.color = '';
    ThNombreComercial.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }

  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
    const ThNombreComercial = document.getElementById(
      'ThNombreComercial'
    ) as HTMLInputElement;

    if (this.FirltroPor === 'Identificacion') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaGestion.filter((elemento) => {
          return elemento.per_identificacion.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThIdentificacion.style.color = 'red';
      } else {
        ThIdentificacion.style.color = '';
      }
    }

    if (this.FirltroPor === 'Nombre') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaGestion.filter((elemento) => {
          return elemento.per_nombrecompleto.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThNombre.style.color = 'red';
      } else {
        ThNombre.style.color = '';
      }
    }

    if (this.FirltroPor === 'Nombre Comercial') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaGestion.filter((elemento) => {
          return elemento.gest_nombrecomercial.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThNombreComercial.style.color = 'red';
      } else {
        ThNombreComercial.style.color = '';
      }
    }
  }
 
  VaciarFiltro() {
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
    const ThNombreComercial = document.getElementById(
      'ThNombreComercial'
    ) as HTMLInputElement;
    ThIdentificacion.style.color = '';
    ThNombre.style.color = '';
    ThNombreComercial.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }
}
