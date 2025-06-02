import { Component, Injectable, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import {
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
} from 'src/app/Modelos/login.interface';
import { Tipo_ServicioI, ServicioI } from 'src/app/Modelos/response.interface';
import { ApiService } from 'src/app/service/api.service';

@Injectable({
  providedIn: 'root',
})
@Component({
  selector: 'app-servicio',
  templateUrl: './servicio.component.html',
  styleUrl: './servicio.component.css'
})
export class ServicioComponent implements OnInit {

    constructor(
    private api: ApiService,
    private alerta: Alertas,
    public Fechas: Fechas,
    private cookeService: CookieService
  ) {}

  ngOnInit(): void {
    this.ListarElementos(1);
  }

  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Menu: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'servicio';
  }) as ResultadoMenuI; 
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

    // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Descripción',
    'Descripción Incompleta',
    'Estado',
  ];
  ParametrosEstado: any[] = [
    { name: 'Activo', value: 1 },
    { name: 'Inactivo', value: 0 },
    // { name: 'Eliminados', value: 3 },
  ];

  itemBusqueda = new FormControl('', [Validators.required]);
  txtBusqueda = new FormControl('', [Validators.required]);

  GetBusquedaPor(item: string) {
    this.itemBusqueda.patchValue(item);
    this.txtBusqueda.patchValue('');
    const inputElement = document.getElementById(
      'txtValorBusqueda'
    ) as HTMLInputElement;

    if (item.length > 0 && inputElement != null) {
      inputElement.focus();
    }
  }
  ConvertirMayusculas() {
    this.txtBusqueda.patchValue(this.txtBusqueda.value!.toUpperCase());
  }

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaServicio: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaServicio = [];
      this.FraccionDatos = 0;
    }

    this.ListaServicio = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetServicioFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaServicio = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaServicio.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaServicio.length;
            this.FraccionarValores(0, this.ListaServicio, this.ConstanteFraccion);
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
  FiltrarElemento() {
    const valor: any = this.txtBusqueda.value?.toString();
    let tipo: number;
    if (this.itemBusqueda.value === 'Estado') {
      tipo = 0;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Descripción') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Descripción Incompleta') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
  }
  GetFiltrarElemento(valor: string, tipo: number) {
    this.ListaServicio = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetServicioFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaServicio = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaServicio.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaServicio.length;
            this.FraccionarValores(0, this.ListaServicio, this.ConstanteFraccion);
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
  // ****************************************** OTROS ELEMENTOS *****************************************************************
  TipoServicioList: Tipo_ServicioI[] = [];
  ModoTipoServicio: Number = 0;
  ListarTipoServicio() {
    this.api
      .GetTipoServicioFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.TipoServicioList = tracks['data'];
        })
      )
      .subscribe();
  }
  /************************************** OPERACIONES DE OTROS FORMULARIOS  ******************************************************** */
  TipoServicioForms = new FormGroup({
    tippserv_id: new FormControl(0, Validators.required),
    tippserv_nombre: new FormControl('', Validators.required),
    tippserv_fecha_act: new FormControl(this.Fechas.fecha()),
    tippserv_fecha_desact: new FormControl(this.Fechas.fecha()),
    tippserv_fecha_in: new FormControl(this.Fechas.fecha()),
    tippserv_fecha_mod: new FormControl(this.Fechas.fecha()),
    tippserv_esactivo: new FormControl(true),
  });
  ResetTipoServicioForms() {
    this.TipoServicioForms.reset({
      tippserv_id: 0,
      tippserv_nombre: '',
      tippserv_fecha_act: this.Fechas.fecha(),
      tippserv_fecha_desact: this.Fechas.fecha(),
      tippserv_fecha_in: this.Fechas.fecha(),
      tippserv_fecha_mod: this.Fechas.fecha(),
      tippserv_esactivo: true,
    });
  }

  VerTipoServicio(id: string) {
    this.ModoTipoServicio = 1;
    const resultado: Tipo_ServicioI | undefined = this.TipoServicioList.find((elemento) => {
      return elemento.tippserv_id === Number(id);
    });
    
  if (resultado) {
    this.TipoServicioForms.patchValue({
      tippserv_nombre: resultado.tippserv_nombre,
      tippserv_esactivo: resultado.tippserv_esactivo === '1' ? true : false,
    
    });
  }
    (<HTMLElement>document.getElementById('AgregarTipoServicio')).classList.add(
      'modal--show'
    );
  }

  AgregarTipoServicio() {
    this.TipoServicioList = [];
    this.ServicioForms.patchValue({
      tippserv_id: ''});
    (<HTMLElement>document.getElementById('AgregarTipoServicio')).classList.add(
      'modal--show'
    );
  }

  CerrarAgregarTipoServicio() {
    this.ModoTipoServicio = 0;
    this.ResetTipoServicioForms();
    (<HTMLElement>(
      document.getElementById('AgregarTipoServicio')
    )).classList.remove('modal--show');
  }

  GuardarObjetoTS(datos: any) {
    datos.tippserv_id = Number(datos.tippserv_id);
    datos.tippserv_esactivo = datos.tippserv_esactivo.toString() === 'true' ? '1' : '0';
    this.api
      .PostTipoServicio(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if (exito == 1) {
            this.CerrarAgregarTipoServicio();
          } else {
            this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
          }
        }),
        catchError((error) => {
          this.alerta.ErrorEnLaOperacion();
          throw new Error(error);
        })
      )
      .subscribe();
  }
  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  ServicioForms = new FormGroup({
    serv_id: new FormControl(0, Validators.required),
    tippserv_id: new FormControl('', Validators.required),
    serv_nombre: new FormControl('', Validators.required),
    serv_descripcion: new FormControl(''),
    serv_fecha_act: new FormControl(this.Fechas.fecha()),
    serv_fecha_desact: new FormControl(this.Fechas.fecha()),
    serv_fecha_in: new FormControl(this.Fechas.fecha()),
    serv_fecha_mod: new FormControl(this.Fechas.fecha()),
    serv_esactivo: new FormControl(true),
  });

  ResetServicioForms() {
    this.ServicioForms.reset({
      serv_id: 0,
      tippserv_id: '',
      serv_nombre: '',
      serv_descripcion: '',
      serv_fecha_act: this.Fechas.fecha(),
      serv_fecha_desact: this.Fechas.fecha(),
      serv_fecha_in: this.Fechas.fecha(),
      serv_fecha_mod: this.Fechas.fecha(),
      serv_esactivo: true,
    });
  }
  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
      this.ServicioForms.get('serv_id')?.disable();
      this.ServicioForms.get('tippserv_id')?.disable();
      this.ServicioForms.get('serv_nombre')?.disable();
      this.ServicioForms.get('serv_descripcion')?.disable();
      this.ServicioForms.get('serv_fecha_act')?.disable();
      this.ServicioForms.get('serv_fecha_desact')?.disable();
      this.ServicioForms.get('serv_fecha_in')?.disable();
      this.ServicioForms.get('serv_fecha_mod')?.disable();
      this.ServicioForms.get('serv_esactivo')?.disable();
    }
    if (num === 1) {
      //activos
      this.ServicioForms.get('serv_id')?.enable();
      this.ServicioForms.get('tippserv_id')?.enable();
      this.ServicioForms.get('serv_nombre')?.enable();
      this.ServicioForms.get('serv_descripcion')?.enable();
      this.ServicioForms.get('serv_fecha_act')?.enable();
      this.ServicioForms.get('serv_fecha_desact')?.enable();
      this.ServicioForms.get('serv_fecha_in')?.enable();
      this.ServicioForms.get('serv_fecha_mod')?.enable();
      this.ServicioForms.get('serv_esactivo')?.enable();
    }
    if (num === 2) {
      //edicion
      this.ServicioForms.get('tippserv_id')?.enable();
      this.ServicioForms.get('serv_nombre')?.enable();
      this.ServicioForms.get('serv_descripcion')?.enable();
      this.ServicioForms.get('serv_esactivo')?.enable();
    }
  }

  AgregarEditarElemento(num: number) {
    if (num === 1) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Agregar';
      this.ActDesControles(2);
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
    datos.tippserv_id = Number(datos.tippserv_id);
    datos.serv_esactivo = datos.serv_esactivo.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutServicio(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              //this.TextoFiltro.patchValue('');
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
        .PostServicio(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              //this.TextoFiltro.patchValue('');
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
  ActualizaEstado(elemento: ServicioI) {
    elemento.serv_esactivo = (elemento.serv_esactivo == '1' ? 0 : 1).toString();
    this.api.PutServicio(elemento).subscribe((x) => this.ListarElementos(1));
  }
  EliminarElemento(elemento: ServicioI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.serv_esactivo = '3';
        this.api.PutServicio(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }
  CargarElemento(datos: any, num: number) {
    this.ListarTipoServicio();
    this.ServicioForms.patchValue({
      serv_id: datos.serv_id,
      tippserv_id: datos.tippserv_id,
      serv_nombre: datos.serv_nombre,
      serv_descripcion: datos.serv_descripcion,
      serv_fecha_act: this.Fechas.fechaFormato(datos.serv_fecha_act),
      serv_fecha_desact: this.Fechas.fechaFormato(datos.serv_fecha_desact),
      serv_fecha_in: this.Fechas.fechaFormato(datos.serv_fecha_in),
      serv_fecha_mod: this.Fechas.fechaFormato(datos.serv_fecha_mod),
      serv_esactivo: datos.serv_esactivo === '1' ? true : false,
    });

    this.AgregarEditarElemento(num);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    this.TipoServicioList = [];
    this.ResetServicioForms();
    /************ variables de Contenido ********** */
    this.loading = false;

    this.itemBusqueda.patchValue('');
    this.txtBusqueda.patchValue('');

    this.TituloFormulario = '';
    this.ActDesControles(0);
  }
  // ****************************************** PAGINACION *****************************************************************
  DatosCargaMasiva!: any[];
  DatosTemporales: any[] = [];
  ContadorDatos: number = 0;
  RangoPaginacion: number = 0;
  InicioPaginacion: number = 0;
  FinalPaginacion: number = 0;

  FraccionarValores( tipo: number, datos?: any, rango?: number) {
    if (rango != null && datos != null) {
      if (tipo == 0) {
        this.EncerarVariablesPaginacion(0);
        this.ContadorDatos = datos.length;
        this.DatosTemporales = datos;
        this.RangoPaginacion = rango;
        this.FinalPaginacion = rango;
        this.DatosCargaMasiva = datos.slice(
          this.InicioPaginacion,
          this.FinalPaginacion
        );
      }
    } else {
      if (tipo == 0) {
        this.DatosCargaMasiva = this.DatosTemporales.slice(
          this.InicioPaginacion,
          this.FinalPaginacion
        );
      }
    }
  }

  BtnNextUser(tipo: number, rango?: number) {
    if (tipo == 0) {
      if (rango != null) {
        this.FraccionDatos = this.FraccionDatos + this.RangoDatos;
        this.ListarElementos(2);
      }
      this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
      this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
      this.FraccionarValores(0);
    }
  }

  BtnPreviousUser(tipo: number, rango?: number) {
    if (tipo == 0) {
      if (rango != null) {
        this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
        this.ListarElementos(2);
      }

      if (this.InicioPaginacion >= this.RangoPaginacion) {
        this.InicioPaginacion = this.InicioPaginacion - this.RangoPaginacion;
        this.FinalPaginacion = this.FinalPaginacion - this.RangoPaginacion;
        this.FraccionarValores(0);
      }
    }
  }

  EncerarVariablesPaginacion(tipo: number) {
    if (tipo == 0) {
      this.ContadorDatos = 0;
      this.RangoPaginacion = 0;
      this.InicioPaginacion = 0;
      this.FinalPaginacion = 0;
      this.DatosTemporales = [];
    }
  }
  /*********************  FILTRO MODO GENERAL *********************** */
  DatosTemporalesBusqueda: any[] = [];
  FirltroPor: string = '';

  FiltrarPor(filtro: string, etiqueta: number) {
    const TxtFiltro = document.getElementById(
      'TxtFiltro' + etiqueta
    ) as HTMLInputElement;
    const ThNombres = document.getElementById(
      'ThNombres' + etiqueta
    ) as HTMLInputElement;
    const ThDescripcion = document.getElementById(
      'ThDescripcion' + etiqueta
    ) as HTMLInputElement;

    const lblFiltro = document.getElementById(
      'lblFiltro' + etiqueta
    ) as HTMLInputElement;
    lblFiltro.textContent = filtro;
    ThNombres.style.color = '';
    ThDescripcion.style.color = '';
    TxtFiltro.value = '';
    TxtFiltro.disabled = false;
    TxtFiltro.focus();
  }

  FiltrarLista(num: number, etiqueta: number) {
    const TxtFiltro = document.getElementById(
      'TxtFiltro' + etiqueta
    ) as HTMLInputElement;
    const lblFiltro = document.getElementById(
      'lblFiltro' + etiqueta
    ) as HTMLInputElement;
    const contador = TxtFiltro.value!.length;
    this.EncerarVariablesPaginacion(0);
    TxtFiltro.value = TxtFiltro.value!.toUpperCase();
    const ThNombres = document.getElementById(
      'ThNombres' + etiqueta
    ) as HTMLInputElement;
    const ThDescripcion = document.getElementById(
      'ThDescripcion' + etiqueta
    ) as HTMLInputElement;
    if (lblFiltro.textContent === 'Nombre') {
      let nombre = TxtFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaServicio.filter((elemento) => {
          return elemento.serv_nombre.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(0, resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThNombres.style.color = 'red';
      } else {
        ThNombres.style.color = '';
      }
    }
    if (lblFiltro.textContent === 'Descripcion') {
      let nombre = TxtFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaServicio.filter((elemento) => {
          return elemento.serv_descripcion.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(0, resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThDescripcion.style.color = 'red';
      } else {
        ThDescripcion.style.color = '';
      }
    }
  }

  VaciarFiltro(etiqueta: number) {
    const TxtFiltro = document.getElementById(
      'TxtFiltro' + etiqueta
    ) as HTMLInputElement;
    const ThNombres = document.getElementById(
      'ThNombres' + etiqueta
    ) as HTMLInputElement;
    const ThDescripcion = document.getElementById(
      'ThDescripcion' + etiqueta
    ) as HTMLInputElement;
    const lblFiltro = document.getElementById(
      'lblFiltro' + etiqueta
    ) as HTMLInputElement;
    lblFiltro.textContent = '';
    ThNombres.style.color = '';
    ThDescripcion.style.color = '';
    TxtFiltro.disabled = true;
    TxtFiltro.value = '';
    this.FirltroPor = '';
    if (etiqueta === 0) {
      this.FraccionarValores(
        0,
        this.DatosTemporalesBusqueda,
        this.ConstanteFraccion
      );
    }
  }
}