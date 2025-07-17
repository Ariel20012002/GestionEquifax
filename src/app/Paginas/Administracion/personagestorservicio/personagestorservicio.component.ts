import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import {
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
  ResultadoServicioI,
} from 'src/app/Modelos/login.interface';
import { ApiService } from 'src/app/service/api.service';
import { AsignacionFiltroI, Persona_Gestor_ServicioI, FiltroBuscarAsignacionesGestores, GestorI, ServicioI } from 'src/app/Modelos/response.interface';

@Component({
  selector: 'app-personagestorservicio',
  templateUrl: './personagestorservicio.component.html',
  styleUrl: './personagestorservicio.component.css'
})

export class PersonagestorservicioComponent implements OnInit {

  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public Fechas: Fechas,
    private cookeService: CookieService
  ) {}

  ngOnInit(): void {
    this.ListarElementos(1);
  }

  /*
  ServiciosGestor() {
    for (let datos of this.Servicio) {
      let servicio: any = {
        serv_id: Number(datos.serv_id),
        serv_descripcion: datos.serv_descripcion,
        serv_nombre: datos.serv_nombre,
        tippserv_nombre: datos.tippserv_nombre,
      };
      this.ServicioGestor.push(servicio);
      this.TodasServicioList.push(servicio.serv_id);
    }
  }
 */
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Menu: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'personagestorservicio';
  }) as ResultadoMenuI;
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;
  
  ServicioGestor: any[] = [];
  Servicio: ResultadoServicioI[] = this.permisos.servicio;
  // ****************************************** OTROS ELEMENTOS *****************************************************************
  tipoBusqueda: any[] = [
    { id: 1, name: 'Cedula', value:'1'},
    { id: 2, name: 'Ruc', value:'2'}
  ];

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  BuscarForms = new FormGroup({
    identificacion: new FormControl('', Validators.required),
    nombres_persona: new FormControl('', Validators.required),
    servicio: new FormControl('0', Validators.required),
    gestor: new FormControl('0', Validators.required)
  });
  consultaForm = new FormGroup({
    identificacion: new FormControl('', Validators.required),
    servicio: new FormControl('0', Validators.required),
    tipo: new FormControl('0', Validators.required)
  });

  realizarConsultaExterna(datos:any)
  {
    console.log(datos)
     this.api
      .GetBusquedaExternaMod(datos.identificacion,Number(datos.tipo),Number(datos.servicio))
      .pipe(
        map((tracks) => {
          console.log(tracks['data']);
          
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();

  }
  ResetBuscarForms() {
    this.BuscarForms.reset({
      identificacion: '',
      nombres_persona: '',
      servicio: '0',
      gestor: '0'
    });
  }

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaPersonaGestorServicio: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');
    if (num === 1) {
      this.ListaPersonaGestorServicio = [];
      this.FraccionDatos = 0;
    }

    this.ListaPersonaGestorServicio = [];
    this.api
      .GetPersonaGestorServicioFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaPersonaGestorServicio = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaPersonaGestorServicio.length === 0) {
            CargandoLoad.classList.remove('modal--show');
            this.alerta.NoExistenDatos();
          } else {
            CargandoLoad.classList.remove('modal--show');
            this.ContadorDatosGeneral = this.ListaPersonaGestorServicio.length;
            this.FraccionarValores(
              this.ListaPersonaGestorServicio,
              this.ConstanteFraccion
            );
          }
        }),
        catchError((error) => {
          CargandoLoad.classList.remove('modal--show');
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();
  }

  /************************************** ELEMENTO DE BUSQUEDA  ******************************************************** */
  TodasServicioList: ServicioI[] = [];
  ListarServicioT() {
    this.api
      .GetServicioFracionado(0, 0)
      .pipe(
        map((tracks) => {
          let datos = tracks['data'];
          this.TodasServicioList = datos;
        })
      )
      .subscribe();
  }

  TodosGestorList: GestorI[] = [];

  ListarGestoresT() {
    this.TodosGestorList = [];
    this.api
      .GetGestoresFracionadoFiltro('g', 20)
      .pipe(
        map((tracks) => {
          this.TodosGestorList = tracks['data'];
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
    let filtro: FiltroBuscarAsignacionesGestores = {
      identificacion: (datos.identificacion.trim() == ''
        ? '0'
        : datos.identificacion.trim())!,
      nombres_persona: (datos.nombres_persona.trim() == ''
        ? '0'
        : datos.nombres_persona.trim())!,
      servicio: datos.servicio,
      gestor: datos.gestor
    };

    this.ListaPersonaGestorServicio = [];
    this.loading = true;
    this.api
      .GetBuscarAsignacionFiltro(filtro)
      .pipe(
        map((tracks) => {
          console.log(tracks['data']);
          this.ListaPersonaGestorServicio = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaPersonaGestorServicio.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaPersonaGestorServicio.length;
            this.FraccionarValores(this.ListaPersonaGestorServicio, this.ConstanteFraccion);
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
  TituloFormulario = '';

  BusquedaCedulaForms = new FormGroup({
    per_identificacion: new FormControl('', Validators.required)
  });

  ResetBusquedaCedulaForms() {
    this.BusquedaCedulaForms.reset({
      per_identificacion: '',
    });
  }

  /*
  PersonaGestorServicioForms = new FormGroup({
    pgs_id: new FormControl(0, Validators.required),
    serv_id: new FormControl('', Validators.required),
    per_id: new FormControl('', Validators.required),
    ges_idasignado: new FormControl('', Validators.required),
    pgs_observacion: new FormControl(''),
    pgs_esactivo: new FormControl(true)
  });
  */

  PersonaGestorServicioForms = new FormGroup({
    pgs_id: new FormControl(0, Validators.required),
    serv_id: new FormControl('', Validators.required),
    per_id: new FormControl('', Validators.required),
    ges_idasignado: new FormControl('', Validators.required),
    pgs_observacion: new FormControl(''),
    pgs_esactivo: new FormControl(true)
  });

  ResetPersonaGestorServicioForms() {
    this.PersonaGestorServicioForms.reset({
      pgs_id: 0,
      serv_id: '',
      per_id: '',
      ges_idasignado: '',
      pgs_observacion: '',
      pgs_esactivo: true
    });
  }

  PersonaGestorServicioConsultaForms = new FormGroup({
    per_identificacion: new FormControl(''),
    per_nombrecompleto: new FormControl(''),
    serv_nombre: new FormControl(''),
    serv_descripcion: new FormControl(''),
    ges_nombres: new FormControl(''),
    ges_apellidos: new FormControl(''),
  });

  ResetPersonaGestorServicioConsultaForms() {
    this.PersonaGestorServicioConsultaForms.reset({
      per_identificacion: '',
      per_nombrecompleto: '',
      serv_nombre: '',
      serv_descripcion: '',
      ges_nombres: '',
      ges_apellidos: ''
    });
  }

  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
      this.PersonaGestorServicioForms.get('pgs_id')?.disable();
      this.PersonaGestorServicioForms.get('serv_id')?.disable();
      this.PersonaGestorServicioForms.get('per_id')?.disable();
      this.PersonaGestorServicioForms.get('ges_idasignado')?.disable();
      this.PersonaGestorServicioForms.get('pgs_observacion')?.disable();
      this.PersonaGestorServicioForms.get('pgs_esactivo')?.disable();
      this.PersonaGestorServicioConsultaForms.get('per_identificacion')?.disable();
      this.PersonaGestorServicioConsultaForms.get('per_nombrecompleto')?.disable();
      this.PersonaGestorServicioConsultaForms.get('serv_nombre')?.disable();
      this.PersonaGestorServicioConsultaForms.get('serv_descripcion')?.disable();
      this.PersonaGestorServicioConsultaForms.get('ges_nombres')?.disable();
      this.PersonaGestorServicioConsultaForms.get('ges_apellidos')?.disable();
    }
    if (num === 1) {
      //activos
      this.PersonaGestorServicioForms.get('pgs_id')?.enable();
      this.PersonaGestorServicioForms.get('serv_id')?.enable();
      this.PersonaGestorServicioForms.get('per_id')?.enable();
      this.PersonaGestorServicioForms.get('ges_idasignado')?.enable();
      this.PersonaGestorServicioForms.get('pgs_observacion')?.enable();
      this.PersonaGestorServicioForms.get('pgs_esactivo')?.enable();
      this.BusquedaCedulaForms.get('per_identificacion')?.enable();
    }
    if (num === 2) {
      //edicion
      this.PersonaGestorServicioForms.get('serv_id')?.enable();
      this.PersonaGestorServicioForms.get('per_id')?.enable();
      this.PersonaGestorServicioForms.get('ges_idasignado')?.enable();
      this.PersonaGestorServicioForms.get('pgs_observacion')?.enable();
      this.PersonaGestorServicioForms.get('pgs_esactivo')?.enable();
      this.BusquedaCedulaForms.get('per_identificacion')?.enable();
    }
  }

  AgregarEditarElemento(num: number) {
    if (num === 1) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Agregar';
      this.ActDesControles(1);
    }
    if (num === 2) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Editar';
      this.ActDesControles(2);
    }
    if (num === 3) {
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0);
    }
  }

  CerrarAgregarEditarElemento() {
    this.EncerarComponentes();
  }

  GuardarObjeto(datos: any) {
    datos.per_id = Number(datos.per_id);
    datos.serv_id = Number(datos.serv_id);
    datos.ges_idasignado = Number(datos.ges_idasignado);
    datos.pgs_esactivo = datos.pgs_esactivo.toString() === 'true' ? '1' : '0';

    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutPersonaGestorServicio(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroActualizado();
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
              this.ActDesControles(0);
              this.ActDesControles(2);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            this.ActDesControles(0);
            this.ActDesControles(2);
            throw new Error(error);
          })
        )
        .subscribe();
    } else {
      this.api
        .PostPersonaGestorServicio(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroAgregado();
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
              this.ActDesControles(0);
              this.ActDesControles(2);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            this.ActDesControles(0);
            this.ActDesControles(2);
            throw new Error(error);
          })
        )
        .subscribe();
    }
  }
  
  /************************************** EDITAR ELEMENTO  ******************************************************** */
  EliminarElemento(elemento: Persona_Gestor_ServicioI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.pgs_esactivo = '3';
        this.api.PutPersonaGestorServicio(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    // this.ListarCartera();
    this.BusquedaCedulaForms.patchValue({
      per_identificacion: datos.per_identificacion
    });

    this.PersonaGestorServicioConsultaForms.patchValue({
      per_identificacion: datos.per_identificacion,
      per_nombrecompleto: datos.per_nombrecompleto,
      serv_nombre: datos.serv_nombre,
      serv_descripcion: datos.serv_descripcion,
      ges_nombres: datos.ges_nombres,
      ges_apellidos: datos.ges_apellidos
    });

    this.PersonaGestorServicioForms.patchValue({
      pgs_id: datos.pgs_id,
      serv_id: datos.serv_id,
      per_id: datos.per_id,
      ges_idasignado: datos.ges_idasignado,
      pgs_observacion: datos.pgs_observacion,
      pgs_esactivo: datos.pgs_esactivo == '1' ? true : false
    });
    if (num != 1) {
      this.ListarServicio();
      this.ClienteInf.patchValue(datos.per_nombrecompleto);
      this.ListarGestor(datos.ges_idasignado);
    }
    this.SeleccionarServicio();
    this.AgregarEditarElemento(num);
  }

  // ****************************************** FUNCIONES DE BUSQUEDA *****************************************************************
  ClienteInf = new FormControl(
    { value: '', disabled: true },
    Validators.required
  );

  PersonaId = new FormControl(
    { value: 0, disabled: false },
    Validators.required
  );

  BuscarCliente() {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    let identificacion =
      this.BusquedaCedulaForms.get('per_identificacion')?.value?.trim();
    if (identificacion?.length == 13 || identificacion?.length == 10) {
      CargandoLoad.classList.add('modal--show');
      this.api
        .GetPersonaFracionadoFiltro(identificacion!, 10)
        .pipe(
          map((tracks) => {
            const datos = tracks['data'];
            CargandoLoad.classList.remove('modal--show');
            if (!datos) {
              this.alerta.NoExistenDatos();
            } else {
              this.ClienteInf.patchValue(datos.per_nombrecompleto);
              this.PersonaId.patchValue(datos.per_id);
              this.PersonaGestorServicioForms.get('per_id')?.patchValue(datos.per_id);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorAlRecuperarElementos();
            throw new Error(error);
          })
        )
        .subscribe();
    } else {
      this.ClienteInf.patchValue('');
      this.PersonaId.patchValue(0);
      this.PersonaGestorServicioForms.patchValue({
        per_id: '',
      });
    }
  }

  ServicioList: any[] = [];
  ListarServicio()
  {
      this.ServicioList = [];
      this.api
      .GetServicioFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
      map((tracks) => {
        this.ServicioList = tracks['data'];
        //this.DatosTemporalesBusqueda = tracks['data'];
        if (this.ServicioList.length === 0) {
          this.loading = false;
          this.alerta.NoExistenDatos();
        } else {
          // this.loading = false;
          // this.ContadorDatosGeneral = this. ListaCorreo.length;
          // this.FraccionarValores(
          //   this. ListaCorreo,
          //   this.ConstanteFraccion
          // );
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

  SeleccionarServicio() {
    let serv_id = this.PersonaGestorServicioForms.get('serv_id')?.value;
    if (serv_id != null) {
      this.ListarGestor(serv_id!.toString());
    }
  }

  GestorList: any[] = [];
  ListarGestor(serv_id: string) {
    this.api
      .GetGestoresFracionadoFiltro(serv_id, 9)
      .pipe(
        map((tracks) => {
          let datos = tracks['data'];
          this.GestorList = datos;
        })
      )
      .subscribe();
  }

  NoHayDatos() {
    this.alerta.AlertaValidacionOk('Revise la informacion del cliente');
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    this.ResetPersonaGestorServicioForms();
    this.ResetBusquedaCedulaForms();
    this.ResetPersonaGestorServicioConsultaForms();
    this.ActDesControles(0);
    this.ServicioList = [];
    this.GestorList = [];

    this.ClienteInf.patchValue('');
    this.TituloFormulario = '';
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
    if (this.FirltroPor === 'Identificacion') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaPersonaGestorServicio.filter((elemento) => {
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
  }

  VaciarFiltro() {
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;
    ThIdentificacion.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }
}