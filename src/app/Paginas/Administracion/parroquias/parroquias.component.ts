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
import { CantonI, ParroquiaI } from 'src/app/Modelos/response.interface';
import { ApiService } from 'src/app/service/api.service';

@Injectable({
  providedIn: 'root',
})
@Component({
  selector: 'app-parroquias',
  templateUrl: './parroquias.component.html',
  styleUrl: './parroquias.component.css'
})
export class ParroquiasComponent implements OnInit {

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
    return elemento.men_url === 'parroquias';
  }) as ResultadoMenuI; 
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Nombre',
    'Nombre Incompleto',
    'Codigo',
    'Codigo Incompleto',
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
  ListaParroquia: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaParroquia = [];
      this.FraccionDatos = 0;
    }

    this.ListaParroquia = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetParroquiaFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaParroquia = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaParroquia.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaParroquia.length;
            this.FraccionarValores(this.ListaParroquia, this.ConstanteFraccion);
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
    if (this.itemBusqueda.value === 'Nombre') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Codigo') {
      tipo = 2;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre Incompleto') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Codigo Incompleto') {
      tipo = 4;
      this.GetFiltrarElemento(valor, tipo);
    }
  }

  GetFiltrarElemento(valor: string, tipo: number) {
    this.ListaParroquia = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetParroquiaFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaParroquia = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaParroquia.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaParroquia.length;
            this.FraccionarValores(this.ListaParroquia, this.ConstanteFraccion);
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
  CantonList: CantonI[] = [];
  ModoCanton: Number = 0;
  ListarCanton() {
    this.api
      .GetCantonFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.CantonList = tracks['data'];
        })
      )
      .subscribe();
  }
  
  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  ParroquiaForms = new FormGroup({
    parr_id: new FormControl(0, Validators.required),
    cant_id: new FormControl('', Validators.required),
    parr_codigo: new FormControl('', Validators.required),
    parr_nombre: new FormControl('', Validators.required),
    parr_fecha_act: new FormControl(this.Fechas.fecha()),
    parr_fecha_desact: new FormControl(this.Fechas.fecha()),
    parr_fecha_in: new FormControl(this.Fechas.fecha()),
    parr_fecha_up: new FormControl(this.Fechas.fecha()),
    parr_esactivo: new FormControl(true),
  });

  ResetParroquiaForms() {
    this.ParroquiaForms.reset({
      parr_id: 0,
      cant_id: '',
      parr_codigo: '',
      parr_nombre: '',
      parr_fecha_act: this.Fechas.fecha(),
      parr_fecha_desact: this.Fechas.fecha(),
      parr_fecha_in: this.Fechas.fecha(),
      parr_fecha_up: this.Fechas.fecha(),
      parr_esactivo: true,
    });
  }

  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
      this.ParroquiaForms.get('parr_id')?.disable();
      this.ParroquiaForms.get('cant_id')?.disable();
      this.ParroquiaForms.get('parr_codigo')?.disable();
      this.ParroquiaForms.get('parr_nombre')?.disable();
      this.ParroquiaForms.get('parr_fecha_act')?.disable();
      this.ParroquiaForms.get('parr_fecha_desact')?.disable();
      this.ParroquiaForms.get('parr_fecha_in')?.disable();
      this.ParroquiaForms.get('parr_fecha_up')?.disable();
      this.ParroquiaForms.get('parr_esactivo')?.disable();
    }
    if (num === 1) {
      //activos
      this.ParroquiaForms.get('parr_id')?.enable();
      this.ParroquiaForms.get('cant_id')?.enable();
      this.ParroquiaForms.get('parr_nombre')?.enable();
      this.ParroquiaForms.get('parr_codigo')?.enable();
      this.ParroquiaForms.get('parr_fecha_act')?.enable();
      this.ParroquiaForms.get('parr_fecha_desact')?.enable();
      this.ParroquiaForms.get('parr_fecha_in')?.enable();
      this.ParroquiaForms.get('parr_fecha_up')?.enable();
      this.ParroquiaForms.get('parr_esactivo')?.enable();
    }
    if (num === 2) {
      //edicion
      this.ParroquiaForms.get('cant_id')?.enable();
      this.ParroquiaForms.get('parr_nombre')?.enable();
      this.ParroquiaForms.get('parr_codigo')?.enable();
      this.ParroquiaForms.get('parr_esactivo')?.enable();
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
    datos.cant_id = Number(datos.cant_id);
    datos.parr_esactivo = datos.parr_esactivo.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutParroquia(datos)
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
        .PostParroquia(datos)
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
  ActualizaEstado(elemento: ParroquiaI) {
    elemento.parr_esactivo = (elemento.parr_esactivo == '1' ? 0 : 1).toString();
    this.api.PutParroquia(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento: ParroquiaI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.parr_esactivo = '3';
        this.api.PutParroquia(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    this.ListarCanton();
    this.ParroquiaForms.patchValue({
      parr_id: datos.parr_id,
      cant_id: datos.cant_id,
      parr_nombre: datos.parr_nombre,
      parr_codigo: datos.parr_codigo,
      parr_fecha_act: this.Fechas.fechaFormato(datos.parr_fecha_act),
      parr_fecha_desact: this.Fechas.fechaFormato(datos.parr_fecha_desact),
      parr_fecha_in: this.Fechas.fechaFormato(datos.parr_fecha_in),
      parr_fecha_up: this.Fechas.fechaFormato(datos.parr_fecha_up),
      parr_esactivo: datos.parr_esactivo === '1' ? true : false,
    });

    this.AgregarEditarElemento(num);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    this.CantonList = [];
    this.ResetParroquiaForms();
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
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;

    ThNombre.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }
  
  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
    if (this.FirltroPor === 'Nombre') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaParroquia.filter((elemento) => {
          return elemento.parr_nombre.includes(nombre.toUpperCase());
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
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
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
