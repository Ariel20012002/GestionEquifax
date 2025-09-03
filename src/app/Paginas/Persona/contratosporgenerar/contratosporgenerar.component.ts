import { Component, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
  FormArray
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';
import {
  ResultadoServicioI,
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
} from 'src/app/Modelos/login.interface';
import { ApiService } from 'src/app/service/api.service';
import {
  PersonaI,
  EstadoI,
  CorreoI,
  TelefonoI,
  DireccionI,
  Persona_Gestor_ServicioI,
  GestionarPropio,
  GestorI,
  Tipo_CorreoI,
  Tipo_DireccionI,
  Tipo_TelefonoI,
  FiltroAsignacionesGestoresGestion,
  FiltroGestion,
  CalificacionI,
  ServicioI, DataRoot,
  CalificadorI,
  ScoreI,
  Producto_ServicioI,
  Plan_ServicioI
} from 'src/app/Modelos/response.interface';

@Component({
  selector: 'app-contratosporgenerar',
  templateUrl: './contratosporgenerar.component.html',
  styleUrl: './contratosporgenerar.component.css'
})

export class ContratosporgenerarComponent implements OnInit {

  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public fechas: Fechas,
    private route: ActivatedRoute,
    public validar: TipoDeTexto,
    private router: Router
  ) { }

  PaginaEstilo: string = '';
  Animacion() { }

  ngOnInit(): void {
    this.ServiciosGestor();

    if (this.Rol == 'ADMINISTRADOR' || this.Rol == 'COORDINADOR' || this.Rol == 'AUXILIAR COORDINADOR') {

      /*
      this.BuscarForms.patchValue({
        servicio: this.TodasServicios[this.TodasServicios.length - 1],
      });
      */
      this.GetFiltrarElemento(this.BuscarForms.value);

    } else {
      this.ListarElementos(1);
    }

  }

  ServicioGestor: any[] = [];
  TodasServicios: number[] = [];
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Rol: string = this.Usuario.ges_rol;
  Menu: ResultadoMenuI[] = this.permisos.menu;
  Servicio: ResultadoServicioI[] = this.permisos.servicio;
  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'contratos/contratosporgenerar';
  }) as ResultadoMenuI;
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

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

  // ****************************************** CONTROLES *****************************************************************
  BuscarForms = new FormGroup({
    identificacion: new FormControl('', Validators.required),
    nombres_persona: new FormControl('', Validators.required),
    servicio: new FormControl(0, Validators.required),
    gestor: new FormControl(0, Validators.required),
  });  

  ResetBuscarForms() {
    this.BuscarForms.reset({
      identificacion: '',
      nombres_persona: '',
      servicio: 0,
      gestor: 0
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

  GetFiltrarElemento(datos: any) {
    let filtro: FiltroAsignacionesGestoresGestion = {
      tipo: 1,
      identificacion: (datos.identificacion.trim() == ''
        ? '0'
        : datos.identificacion.trim())!,
      nombres_persona: (datos.nombres_persona.trim() == ''
        ? '0'
        : datos.nombres_persona.trim())!,
      servicio:
        datos.servicio == '0' ? this.TodasServicios : [Number(datos.servicio)],
      gestor: datos.gestor
    };

    this.ListaCGenerar = [];
    this.loading = true;
    this.api
      .GetAsignacionGestorCGeneradoFiltro(filtro)
      .pipe(
        map((tracks) => {
          console.log(tracks['data']);
          this.ListaCGenerar = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaCGenerar.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaCGenerar.length;
            this.FraccionarValores(this.ListaCGenerar, this.ConstanteFraccion);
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
  
  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaCGenerar: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');
    if (num === 1) {
      this.FraccionDatos = 0;
    }
    let datos = this.BuscarForms.value;

    let filtro: FiltroAsignacionesGestoresGestion = {
      identificacion: (datos.identificacion == ''
        ? '0'
        : datos.identificacion)!,
      nombres_persona: (datos.nombres_persona == ''
        ? '0'
        : datos.nombres_persona)!,
      servicio:
        datos.servicio == 0 ? this.TodasServicios : [Number(datos.servicio)],
      // cartera: [7,10],
      gestor: datos.gestor!,
      tipo: 0,
    }
    this.loading = true;
    this.ListaCGenerar = [];
    this.api
      .GetAsignacionGestorCGeneradoFiltro(filtro)
      .pipe(
        map((tracks) => {
          this.ListaCGenerar = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaCGenerar.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
            this.ContadorDatosGeneral = 0;
            this.ContadorDatos = 0;
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaCGenerar.length;
            this.FraccionarValores(this.ListaCGenerar, this.ConstanteFraccion);
          }
          CargandoLoad.classList.remove('modal--show');
        }),
        catchError((error) => {
          this.loading = false;
          CargandoLoad.classList.remove('modal--show');
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }
  
  GenerarContrato(datos: any) {
    this.router.navigate([
      '/contrato',
      datos.identificacion,
      datos.serv_id,
      datos.ges_id,
      datos.per_id_ultima_gestion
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
      //this.ListarElementos(2);
    }
    this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
    this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
    this.FraccionarValores();
  }

  BtnPreviousUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
      //this.ListarElementos(2);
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

    ThNombre.style.color = '';
    ThIdentificacion.style.color = '';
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

    if (this.FirltroPor === 'Identificacion') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaCGenerar.filter((elemento) => {
          return elemento.identificacion.includes(nombre.toUpperCase());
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
        const resultado = this.ListaCGenerar.filter((elemento) => {
          return elemento.nombres_per.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThNombre.style.color = 'red';
      } else {
        ThNombre.style.color = '';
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
    ThIdentificacion.style.color = '';
    ThNombre.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }
}
